import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { PGlite } from "@electric-sql/pglite";
import type { Sql } from "../db.ts";
import { manageFinance } from "./ledger.server.ts";

const migration = new URL("../../../migrations/0022_rl_finance_ledger.sql", import.meta.url);
function sqlFor(db: PGlite): Sql {
  const sql = (async <T = Record<string, unknown>>(strings: TemplateStringsArray, ...values: unknown[]) => {
    let text = strings[0];
    for (let i = 0; i < values.length; i++) text += `$${i + 1}${strings[i + 1]}`;
    return (await db.query<T>(text, values)).rows;
  }) as Sql;
  sql.query = async <T = Record<string, unknown>>(text: string, values: unknown[] = []) => (await db.query<T>(text, values)).rows;
  return sql;
}

test("finance schema enforces owner, balanced entries, idempotency, reversal and month close", async () => {
  const db = new PGlite();
  try {
    await db.exec("create table user_roles(user_id text, role text, status text);");
    await db.exec(await readFile(migration, "utf8"));
    await db.query("insert into user_roles values ('owner','super_admin','approved')");
    const defaults = await db.query<{ currency: string; kind: string; balance: string; active: boolean }>(`select a.currency,a.kind,coalesce(sum(case when a.kind in ('cash','wallet') then e.debit-e.credit else e.credit-e.debit end),0)::text as balance, bool_and(a.active) as active from finance_accounts a left join finance_entries e on e.account_id=a.id where a.code like 'default:%' group by a.currency,a.kind order by a.currency,a.kind`);
    assert.equal(defaults.rows.length, 6);
    assert.ok(defaults.rows.every((row) => row.balance === "0" && row.active));
    await assert.rejects(() => db.query("select rl_finance_create_account('other','cash1','Cash','cash','EUR',null,0,'account-key-1')"));
    const account = (await db.query<{ id: string }>("select rl_finance_create_account('owner','cash1','Cash','cash','EUR',null,100,'account-key-1') as id")).rows[0].id;
    await db.query("select rl_finance_ensure_currency_accounts('EUR')");
    const income = (await db.query<{ id: string }>("select id from finance_accounts where code='sys:income:sales:EUR'" )).rows[0].id;
    const journalArgs = ["owner", "journal-1", "income", "Test sale", "2026-11-15T12:00:00Z", JSON.stringify([
      { account_id: account, currency: "EUR", debit: "20", credit: "0" },
      { account_id: income, currency: "EUR", debit: "0", credit: "20" },
    ]), JSON.stringify({}), "sale-key-0001"];
    const postSql = "select rl_finance_post_journal($1,$2,$3,$4,$5::timestamptz,$6::jsonb,$7::jsonb,$8) as id";
    const posted = await db.query<{ id: string }>(postSql, journalArgs);
    assert.equal(posted.rows[0].id, "journal-1");
    const repeated = await db.query<{ id: string }>(postSql, journalArgs);
    assert.equal(repeated.rows[0].id, "journal-1");
    await assert.rejects(() => db.query("update finance_journals set description='changed' where id='journal-1'"), /immutable/);
    const reverse = await db.query<{ id: string }>("select rl_finance_post_journal($1,$2,'reversal','Reversal','2026-11-16T12:00:00Z',$3::jsonb,$4::jsonb,$5,'journal-1') as id", ["owner","reversal-1",JSON.stringify([
      { account_id: account, currency: "EUR", debit: "0", credit: "20" },
      { account_id: income, currency: "EUR", debit: "20", credit: "0" },
    ]), JSON.stringify({}), "reverse-key-0001"]);
    assert.equal(reverse.rows[0].id, "reversal-1");
    const report = await db.query<{ report: unknown }>("select rl_finance_month_report('2026-11-01'::date) as report");
    const reportText = JSON.stringify(report.rows[0].report);
    assert.ok(reportText.includes("EUR"));
    assert.ok(reportText.includes("openingCash"));
    assert.ok(reportText.includes("openingWallet"));
    assert.ok(reportText.includes("closingCash"));
    assert.ok(reportText.includes("closingWallet"));
    await db.query("select rl_finance_close_month('owner','close-1','2026-11-01'::date,'close-key-001')");
    await assert.rejects(() => db.query(postSql, ["owner","late-1","income","Late","2026-11-18T12:00:00Z",JSON.stringify([{ account_id: account, currency: "EUR", debit: "1", credit: "0" },{ account_id: income, currency: "EUR", debit: "0", credit: "1" }]),JSON.stringify({}),"late-key-001"]), /period-closed/);
  } finally { await db.close(); }
});

test("finance API service records real balances per currency without aggregating currencies", async () => {
  const db = new PGlite();
  try {
    await db.exec("create table user_roles(user_id text, role text, status text);");
    await db.exec(await readFile(migration, "utf8"));
    await db.query("insert into user_roles values ('owner','super_admin','approved')");
    const sql = sqlFor(db);
    const accounts = await manageFinance(sql, "owner", { op: "overview" }) as { accounts: Array<{id:string; currency:string; kind:string; balance:string}>; balances: Array<{currency:string;cash:string;wallet:string}> };
    assert.equal(accounts.accounts.length, 6);
    assert.deepEqual(accounts.balances.map((row) => [row.currency,row.cash,row.wallet]), [["EUR","0","0"],["IQD","0","0"],["USD","0","0"]]);
    const opening = await manageFinance(sql, "owner", { op:"createAccount", name:"Verified test cash", kind:"cash", currency:"EUR", openingBalance:"100", idempotencyKey:"opening-cash-0001" }) as {id:string};
    const eurCash = { id: opening.id };
    const eurWallet = accounts.accounts.find((a) => a.currency === "EUR" && a.kind === "wallet")!;
    const usdWallet = accounts.accounts.find((a) => a.currency === "USD" && a.kind === "wallet")!;
    const income = await manageFinance(sql, "owner", { op:"record", kind:"income", accountId:eurCash.id, amount:"20", category:"sales", description:"Owner recorded sale", idempotencyKey:"owner-sale-0001" }) as {id:string};
    await manageFinance(sql, "owner", { op:"record", kind:"transfer", fromAccountId:eurCash.id, toAccountId:eurWallet.id, amount:"5", description:"Owner recorded transfer", idempotencyKey:"owner-transfer-0001" });
    await manageFinance(sql, "owner", { op:"record", kind:"exchange", fromAccountId:eurCash.id, toAccountId:usdWallet.id, amount:"10", fee:"0", transactionRate:"1.5", description:"Owner confirmed exchange rate", idempotencyKey:"owner-exchange-0001" });
    const reversed = await manageFinance(sql, "owner", { op:"reverse", journalId:income.id, reason:"Correct entered sale", idempotencyKey:"owner-reversal-0001" }) as {id:string};
    assert.ok(reversed.id);
    const result = await manageFinance(sql, "owner", { op:"overview" }) as { accounts: Array<{id:string; currency:string; kind:string; balance:string}>; balances: Array<{currency:string;cash:string;wallet:string}> };
    const byCurrency = new Map(result.balances.map((row) => [row.currency,row]));
    assert.equal(byCurrency.get("EUR")?.cash, "85");
    assert.equal(byCurrency.get("EUR")?.wallet, "5");
    assert.equal(byCurrency.get("USD")?.wallet, "15");
    assert.equal(byCurrency.has("EUR+USD"), false);
    assert.equal(Number((await db.query<{n:number}>("select count(*)::int as n from finance_audit_log" )).rows[0].n), 6);
  } finally { await db.close(); }
});
