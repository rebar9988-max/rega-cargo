import type { Sql } from "../db.ts";
import { requireSuperAdmin } from "../auth/authority.server.ts";
import { fetchReferenceRates, formatMicros, MICROS, parseFee, parseMoney, rateToNanos, exchangeAmount } from "./ledger.ts";

export const FINANCE_MIGRATION = "0022_rl_finance_ledger.sql";
const MAX_PAGE = 50;
const text = (value: unknown, max = 240) => (typeof value === "string" && value.trim().length <= max ? value.trim() : "");
const id = () => crypto.randomUUID().replace(/-/g, "");

export class FinanceError extends Error {
  code: string;
  field?: string;
  constructor(code: string, field?: string) {
    super(code);
    this.code = code;
    this.field = field;
  }
}

type Account = { id: string; code: string; name: string; kind: string; currency: string; party: string | null; active: boolean; isSystem: boolean; balance: string };
type Entry = { accountId: string; currency: string; debit: string; credit: string };

async function accounts(sql: Sql, includeSystem = false): Promise<Account[]> {
  const rows = await sql.query<Record<string, unknown>>(
    `select a.id, a.code, a.name, a.kind, a.currency, a.party, a.active, a.is_system,
      coalesce(sum(case when a.kind in ('cash','wallet','receivable') then e.debit-e.credit else e.credit-e.debit end),0)::text as balance
     from finance_accounts a left join finance_entries e on e.account_id=a.id
     where ($1::boolean or not a.is_system)
     group by a.id order by a.currency, a.kind, a.name, a.id`,
    [includeSystem],
  );
  return rows.map((r) => ({
    id: String(r.id), code: String(r.code), name: String(r.name), kind: String(r.kind), currency: String(r.currency),
    party: r.party == null ? null : String(r.party), active: r.active === true, isSystem: r.is_system === true, balance: String(r.balance ?? "0"),
  }));
}

async function journals(sql: Sql, page: number, pageSize: number, currency?: string) {
  const safePage = Math.max(1, Math.min(10_000, Math.floor(page)));
  const safeSize = Math.max(1, Math.min(MAX_PAGE, Math.floor(pageSize)));
  const total = Number((await sql.query<{ count: number }>(`select count(*)::int as count from finance_journals j where ($1::text is null or exists(select 1 from finance_entries e where e.journal_id=j.id and e.currency=$1))`, [currency ?? null]))[0]?.count ?? 0);
  const rows = await sql.query<Record<string, unknown>>(
    `select j.id,j.kind,j.description,j.occurred_at,j.metadata,j.reversal_of,j.actor_id,j.created_at,
      coalesce(jsonb_agg(jsonb_build_object('accountId',a.id,'accountName',a.name,'accountKind',a.kind,'currency',e.currency,'debit',e.debit::text,'credit',e.credit::text) order by a.name) filter (where e.id is not null),'[]'::jsonb) as entries
     from finance_journals j left join finance_entries e on e.journal_id=j.id left join finance_accounts a on a.id=e.account_id
     where ($1::text is null or exists(select 1 from finance_entries e2 where e2.journal_id=j.id and e2.currency=$1))
     group by j.id order by j.occurred_at desc,j.id desc limit $2 offset $3`,
    [currency ?? null, safeSize, (safePage - 1) * safeSize],
  );
  return { rows: rows.map((r) => ({ ...r, entries: typeof r.entries === "string" ? JSON.parse(r.entries) : r.entries })), total, page: safePage, pageSize: safeSize };
}

async function closures(sql: Sql) {
  return sql.query<Record<string, unknown>>(`select id,period_start,period_end,report,actor_id,created_at from finance_monthly_closures order by period_start desc limit 60`);
}

async function requireAccount(sql: Sql, accountId: string, allowed: string[], currency?: string) {
  const row = (await sql.query<Record<string, unknown>>(`select id,kind,currency,active from finance_accounts where id=$1 and not is_system`, [accountId]))[0];
  if (!row || row.active !== true || !allowed.includes(String(row.kind)) || (currency && row.currency !== currency)) throw new FinanceError("invalid-account", "accountId");
  return { id: String(row.id), kind: String(row.kind), currency: String(row.currency) };
}

function amount(raw: unknown, currency: string, field: string) {
  try { return parseMoney(String(raw ?? ""), currency); } catch (e) { throw new FinanceError((e as Error).message, field); }
}

function entry(accountId: string, currency: string, debit: bigint, credit: bigint): Entry {
  return { accountId, currency, debit: formatMicros(debit, 6), credit: formatMicros(credit, 6) };
}

async function systemAccount(sql: Sql, code: string, currency: string): Promise<string> {
  await sql.query(`select rl_finance_ensure_currency_accounts($1)`, [currency]);
  const row = (await sql.query<{ id: string }>(`select id from finance_accounts where code=$1 and active`, [`sys:${code}:${currency}`]))[0];
  if (!row) throw new FinanceError("account-unavailable");
  return row.id;
}

async function post(sql: Sql, actor: string, draft: {
  kind: string; description: string; entries: Entry[]; metadata: Record<string, unknown>;
  idempotencyKey: string; occurredAt?: string; reversalOf?: string | null;
}) {
  const journalId = id();
  try {
    const result = await sql.query<{ id: string }>(
      `select rl_finance_post_journal($1,$2,$3,$4,$5::timestamptz,$6::jsonb,$7::jsonb,$8,$9) as id`,
      [actor, journalId, draft.kind, draft.description, draft.occurredAt ?? new Date().toISOString(), JSON.stringify(draft.entries.map((e) => ({ account_id: e.accountId, currency: e.currency, debit: e.debit, credit: e.credit }))), JSON.stringify(draft.metadata), draft.idempotencyKey, draft.reversalOf ?? null],
    );
    return { id: result[0].id, idempotent: result[0].id !== journalId };
  } catch (e) {
    const err = e as { code?: string; message?: string };
    const message = err.message ?? "";
    if (err.code === "42501") throw new FinanceError("forbidden");
    if (err.code === "55000" || message.includes("period-closed")) throw new FinanceError("period-closed");
    if (err.code === "23505" || message.includes("already-reversed") || message.includes("idempotency-conflict")) throw new FinanceError("duplicate");
    if (err.code === "23514" && message.includes("unbalanced")) throw new FinanceError("unbalanced");
    if (err.code === "23514" && message.includes("insufficient-balance")) throw new FinanceError("insufficient-balance");
    if (err.code === "22023" || err.code === "23514") throw new FinanceError("invalid");
    throw e;
  }
}

function isoDate(raw: unknown): string {
  if (typeof raw !== "string" || !/^\d{4}-\d{2}$/.test(raw)) throw new FinanceError("invalid-period");
  const date = `${raw}-01`;
  const parsed = new Date(`${date}T00:00:00.000Z`);
  if (!Number.isFinite(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== date) throw new FinanceError("invalid-period");
  return date;
}

export async function financeOverview(sql: Sql) {
  const [allAccounts, latest, closed] = await Promise.all([accounts(sql), journals(sql, 1, 10), closures(sql)]);
  const ledgerAccounts = allAccounts.filter((a) => ["cash","wallet","receivable","payable"].includes(a.kind));
  const sums = new Map<string, { cash: bigint; wallet: bigint; receivables: bigint; payables: bigint }>();
  for (const account of ledgerAccounts) {
    const sum = sums.get(account.currency) ?? { cash: 0n, wallet: 0n, receivables: 0n, payables: 0n };
    const value = decimalToMicros(account.balance);
    if (account.kind === "cash") sum.cash += value;
    if (account.kind === "wallet") sum.wallet += value;
    if (account.kind === "receivable") sum.receivables += value;
    if (account.kind === "payable") sum.payables += value;
    sums.set(account.currency, sum);
  }
  return {
    accounts: ledgerAccounts,
    balances: [...sums].sort(([a],[b]) => a.localeCompare(b)).map(([currency,s]) => ({currency,cash:formatMicros(s.cash,6),wallet:formatMicros(s.wallet,6),receivables:formatMicros(s.receivables,6),payables:formatMicros(s.payables,6)})),
    recent: latest.rows,
    transactionCount: latest.total,
    closures: closed.map((c) => ({...c, report: typeof c.report === "string" ? JSON.parse(c.report) : c.report})),
    systemCurrencyAccounts: allAccounts.filter((a) => a.isSystem),
  };
}

function decimalToMicros(raw: string): bigint {
  const value = raw.trim();
  const match = value.match(/^(-?)(\d+)(?:\.(\d+))?$/);
  if (!match) throw new FinanceError("unavailable");
  return BigInt(match[1] ? `-${match[2]}` : match[2]) * MICROS + BigInt(`${match[3] ?? ""}000000`.slice(0,6)) * (match[1] ? -1n : 1n);
}

export async function manageFinance(sql: Sql, actor: string, input: Record<string, unknown>): Promise<unknown> {
  await requireSuperAdmin(sql, actor);
  const op = text(input.op, 32);
  if (op === "overview") return financeOverview(sql);
  if (op === "rates") {
    const base = text(input.base, 3).toUpperCase();
    const quote = text(input.quote, 3).toUpperCase();
    if (!/^[A-Z]{3}$/.test(base) || !/^[A-Z]{3}$/.test(quote) || base === quote) throw new FinanceError("invalid-currency");
    try { return { rate: (await fetchReferenceRates(base, [quote]))[0] }; }
    catch (e) { throw new FinanceError((e as Error).message === "invalid-currency" ? "invalid-currency" : "rates-unavailable"); }
  }
  if (op === "createAccount") {
    const name = text(input.name, 120), kind = text(input.kind, 20), currency = text(input.currency, 3).toUpperCase();
    const party = text(input.party, 160);
    let opening = 0n;
    if (["cash","wallet"].includes(kind) && input.openingBalance) {
      try { opening = parseFee(String(input.openingBalance), currency); } catch (e) { throw new FinanceError((e as Error).message, "openingBalance"); }
    }
    const key = text(input.idempotencyKey, 120);
    if (!name || !key || !["cash","wallet","receivable","payable"].includes(kind)) throw new FinanceError("invalid");
    if (["receivable","payable"].includes(kind) && !party) throw new FinanceError("invalid", "party");
    try {
      const r = await sql.query<{ id: string }>(`select rl_finance_create_account($1,$2,$3,$4,$5,$6,$7::numeric,$8) as id`, [actor,id(),name,kind,currency,party||null,formatMicros(opening,6),key]);
      return { id: r[0].id };
    } catch (e) {
      const err = e as { code?: string; message?: string };
      if (err.code === "42501") throw new FinanceError("forbidden");
      if (err.code === "23505") throw new FinanceError("duplicate");
      if (err.code === "22023") throw new FinanceError("invalid");
      throw e;
    }
  }
  if (op === "setAccountActive") {
    const accountId = text(input.accountId, 80);
    if (!accountId || typeof input.active !== "boolean") throw new FinanceError("invalid");
    try {
      const r = await sql.query<{ changed: boolean }>(`select rl_finance_set_account_active($1,$2,$3) as changed`, [actor,accountId,input.active]);
      return { changed: r[0].changed };
    } catch (e) {
      const err = e as { code?: string; message?: string };
      if (err.code === "42501") throw new FinanceError("forbidden");
      if (err.code === "P0002") throw new FinanceError("not-found");
      throw e;
    }
  }
  if (op === "list") {
    const currency = text(input.currency,3).toUpperCase();
    return journals(sql, Number(input.page ?? 1), Number(input.pageSize ?? 30), currency && /^[A-Z]{3}$/.test(currency) ? currency : undefined);
  }
  if (op === "record") {
    const kind = text(input.kind,32) as string;
    const description = text(input.description,240);
    const key = text(input.idempotencyKey,120);
    const category = text(input.category,32);
    if (!description || !key) throw new FinanceError("invalid");
    let metadata: Record<string, unknown> = { category };
    const entries: Entry[] = [];
    const accountId = text(input.accountId,80);
    let currency = "";
    if (kind === "income" || kind === "expense") {
      const acct = await requireAccount(sql, accountId, ["cash","wallet"]);
      currency = acct.currency;
      const value = amount(input.amount, currency, "amount");
      const systemCode = kind === "income" ? (category === "sales" ? "income:sales" : "income:other") : `expense:${["purchase","delivery","operating"].includes(category) ? category : "operating"}`;
      const systemId = await systemAccount(sql, systemCode, currency);
      entries.push(kind === "income" ? entry(acct.id,currency,value,0n) : entry(systemId,currency,value,0n));
      entries.push(kind === "income" ? entry(systemId,currency,0n,value) : entry(acct.id,currency,0n,value));
    } else if (kind === "transfer") {
      const from = await requireAccount(sql, text(input.fromAccountId,80), ["cash","wallet"]);
      const to = await requireAccount(sql, text(input.toAccountId,80), ["cash","wallet"], from.currency);
      if (from.id === to.id) throw new FinanceError("invalid");
      currency = from.currency;
      const value = amount(input.amount,currency,"amount");
      entries.push(entry(to.id,currency,value,0n),entry(from.id,currency,0n,value));
    } else if (kind === "credit_sale" || kind === "purchase_credit") {
      const debt = await requireAccount(sql, text(input.debtAccountId,80), [kind === "credit_sale" ? "receivable" : "payable"]);
      currency = debt.currency;
      const value = amount(input.amount,currency,"amount");
      const systemId = await systemAccount(sql, kind === "credit_sale" ? "income:sales" : "expense:purchase", currency);
      entries.push(kind === "credit_sale" ? entry(debt.id,currency,value,0n) : entry(systemId,currency,value,0n));
      entries.push(kind === "credit_sale" ? entry(systemId,currency,0n,value) : entry(debt.id,currency,0n,value));
      metadata.party = debt.id;
    } else if (kind === "debt_collection" || kind === "debt_payment") {
      const cash = await requireAccount(sql, text(input.accountId,80), ["cash","wallet"]);
      const debt = await requireAccount(sql, text(input.debtAccountId,80), [kind === "debt_collection" ? "receivable" : "payable"], cash.currency);
      currency = cash.currency;
      const value = amount(input.amount,currency,"amount");
      entries.push(kind === "debt_collection" ? entry(cash.id,currency,value,0n) : entry(debt.id,currency,value,0n));
      entries.push(kind === "debt_collection" ? entry(debt.id,currency,0n,value) : entry(cash.id,currency,0n,value));
      metadata.party = debt.id;
    } else if (kind === "exchange") {
      const from = await requireAccount(sql, text(input.fromAccountId,80), ["cash","wallet"]);
      const to = await requireAccount(sql, text(input.toAccountId,80), ["cash","wallet"]);
      if (from.id === to.id || from.currency === to.currency) throw new FinanceError("invalid");
      const gross = amount(input.amount,from.currency,"amount");
      const fee = parseFee(text(input.fee,32),from.currency);
      const rateText = text(input.transactionRate,48);
      const rate = rateToNanos(rateText);
      const quoted = exchangeAmount(gross,fee,rate,to.currency);
      const target = amount(input.targetAmount ?? formatMicros(quoted,6),to.currency,"targetAmount");
      const referenceRate = text(input.referenceRate,48);
      const observedOn = text(input.rateObservedOn,10);
      const fetchedAt = text(input.rateFetchedAt,40);
      let verifiedReference: { rate: string; observedOn: string; fetchedAt: string } | null = null;
      if (referenceRate) {
        rateToNanos(referenceRate);
        const observed = new Date(`${observedOn}T00:00:00.000Z`);
        const fetched = new Date(fetchedAt);
        if (!/^\d{4}-\d{2}-\d{2}$/.test(observedOn) || !Number.isFinite(observed.getTime()) || observed.toISOString().slice(0,10) !== observedOn || !Number.isFinite(fetched.getTime())) throw new FinanceError("invalid-rate");
        try {
          const current = (await fetchReferenceRates(from.currency, [to.currency]))[0];
          if (!current || rateToNanos(current.rate) !== rateToNanos(referenceRate) || current.observedOn !== observedOn) throw new FinanceError("stale-reference-rate");
          verifiedReference = current;
        } catch (e) {
          if (e instanceof FinanceError) throw e;
          throw new FinanceError("rates-unavailable");
        }
      }
      const sourceFx = await systemAccount(sql,"clearing:fx",from.currency);
      const targetFx = await systemAccount(sql,"clearing:fx",to.currency);
      const feeAccount = await systemAccount(sql,"expense:exchange_fee",from.currency);
      entries.push(entry(from.id,from.currency,0n,gross));
      entries.push(entry(sourceFx,from.currency,gross-fee,0n));
      if (fee > 0n) entries.push(entry(feeAccount,from.currency,fee,0n));
      entries.push(entry(to.id,to.currency,target,0n));
      entries.push(entry(targetFx,to.currency,0n,target));
      metadata = {
        fromCurrency: from.currency, fromAmount: formatMicros(gross,6), toCurrency: to.currency,
        toAmount: formatMicros(target,6), transactionRate: rateText, referenceRate: verifiedReference?.rate ?? null,
        rateSource: verifiedReference ? "Frankfurter reference rate · owner confirmed" : "Owner-confirmed transaction rate", referenceSource: verifiedReference ? "Frankfurter" : null,
        rateObservedOn: verifiedReference?.observedOn ?? null, rateFetchedAt: verifiedReference?.fetchedAt ?? null,
        fee: formatMicros(fee,6), referenceUrl: verifiedReference ? `https://api.frankfurter.dev/v2/rates?base=${from.currency}&quotes=${to.currency}` : null,
      };
    } else {
      throw new FinanceError("invalid");
    }
    const posted = await post(sql,actor,{kind,description,entries,metadata,idempotencyKey:key});
    return { ...posted, currency };
  }
  if (op === "reverse") {
    const originalId = text(input.journalId,80), reason = text(input.reason,240), key = text(input.idempotencyKey,120);
    if (!originalId || reason.length < 3 || !key) throw new FinanceError("invalid");
    const original = (await sql.query<Record<string,unknown>>(`select id,kind,description,occurred_at,metadata,reversal_of from finance_journals where id=$1`,[originalId]))[0];
    if (!original || original.kind === "reversal" || original.reversal_of) throw new FinanceError("not-found");
    const prior = (await sql.query<{ id: string }>(`select id from finance_journals where reversal_of=$1`,[originalId]))[0];
    if (prior) throw new FinanceError("duplicate");
    const lines = await sql.query<{account_id:string;currency:string;debit:string;credit:string}>(`select account_id,currency,debit::text,credit::text from finance_entries where journal_id=$1 order by id`,[originalId]);
    const reverseEntries = lines.map((line) => ({ accountId:line.account_id,currency:line.currency,debit:line.credit,credit:line.debit }));
    const metadata = typeof original.metadata === "string" ? JSON.parse(original.metadata) : original.metadata;
    const result = await post(sql,actor,{kind:"reversal",description:`Reversal · ${reason}`,entries:reverseEntries,metadata:{reversalOf:originalId,reason,originalKind:original.kind,originalMetadata:metadata as object},idempotencyKey:key,reversalOf:originalId});
    return result;
  }
  if (op === "previewClose") {
    const period = isoDate(input.period);
    if (new Date(`${period}T00:00:00Z`) >= new Date(`${new Date().toISOString().slice(0,7)}-01T00:00:00Z`)) throw new FinanceError("period-not-ended");
    const end = new Date(Date.UTC(Number(period.slice(0,4)),Number(period.slice(5,7)),1)).toISOString();
    const previousDate = new Date(`${period}T00:00:00.000Z`);
    previousDate.setUTCMonth(previousDate.getUTCMonth() - 1);
    const previousPeriod = previousDate.toISOString().slice(0,10);
    const start = `${period}T00:00:00.000Z`;
    const count = Number((await sql.query<{ count:number }>(`select count(*)::int as count from finance_journals where occurred_at >= $1::timestamptz and occurred_at < $2::timestamptz`,[start,end]))[0]?.count ?? 0);
    const existing = (await sql.query<{id:string;report:unknown;created_at:string}>(`select id,report,created_at from finance_monthly_closures where period_start=$1::date`,[period]))[0];
    const report = existing ? (typeof existing.report === "string" ? JSON.parse(existing.report) : existing.report) : (await sql.query<{report:unknown}>(`select rl_finance_month_report($1::date) as report`,[period]))[0]?.report;
    const normalized = typeof report === "string" ? JSON.parse(report) : report;
    const previous = (await sql.query<{report:unknown}>(`select rl_finance_month_report($1::date) as report`,[previousPeriod]))[0]?.report;
    const previousNormalized = typeof previous === "string" ? JSON.parse(previous) : previous;
    return { periodStart:period,periodEnd:end.slice(0,10),previousPeriod,previousReport:previousNormalized??[],transactionCount:count,report:normalized??[],alreadyClosed:!!existing,closedAt:existing?.created_at??null,hasData:count>0 };
  }
  if (op === "closeMonth") {
    const period=isoDate(input.period), key=text(input.idempotencyKey,120);
    if(!key) throw new FinanceError("invalid");
    const closeId=id();
    try {
      const r=await sql.query<{result:unknown}>(`select rl_finance_close_month($1,$2,$3::date,$4) as result`,[actor,closeId,period,key]);
      const result=r[0].result;
      return typeof result==="string"?JSON.parse(result):result;
    } catch(e) {
      const err=e as {code?:string;message?:string};
      if(err.code==="42501") throw new FinanceError("forbidden");
      if(err.message?.includes("empty-period")) throw new FinanceError("empty-period");
      if(err.code==="22023") throw new FinanceError("period-not-ended");
      throw e;
    }
  }
  if (op === "audit") {
    const rows=await sql.query<Record<string,unknown>>(`select id,actor_id,action,entity_id,details,created_at from finance_audit_log order by created_at desc,id desc limit 100`);
    return {rows};
  }
  throw new FinanceError("invalid");
}

