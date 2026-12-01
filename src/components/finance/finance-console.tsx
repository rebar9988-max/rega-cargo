import { useMemo, useRef, useState, type FormEvent } from "react";
import { btnGhost, btnPrimary, controlClass } from "@/components/field";
import { financeApi } from "@/lib/finance/api";
import type { ReferenceRate } from "@/lib/finance/ledger";

type Row = Record<string, unknown>;
type Overview = { accounts: Row[]; balances: Row[]; recent: Row[]; transactionCount: number; closures: Row[] };
const card = "rounded-2xl border border-line bg-surface p-4 shadow-sm";

async function call(data: Row) {
  try {
    const result = await financeApi({ data });
    if ("error" in result) return { error: String(result.error), data: null };
    return { error: null, data: JSON.parse(result.result) as Row };
  } catch { return { error: "unavailable", data: null }; }
}
const key = () => crypto.randomUUID();
const label = (value: unknown) => typeof value === "string" ? value : "—";

export function FinanceConsole({ initial }: { initial: Overview }) {
  const [overview, setOverview] = useState(initial);
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const [currency, setCurrency] = useState("EUR");
  const [transactionKind, setTransactionKind] = useState("income");
  const [exchangeFrom, setExchangeFrom] = useState("EUR");
  const [exchangeTo, setExchangeTo] = useState("USD");
  const [rate, setRate] = useState<ReferenceRate | null>(null);
  const [preview, setPreview] = useState<Row | null>(null);
  const [transactions, setTransactions] = useState(initial.recent);
  const [transactionPage, setTransactionPage] = useState(1);
  const [transactionTotal, setTransactionTotal] = useState(initial.transactionCount);
  const [transactionCurrency, setTransactionCurrency] = useState("");
  const [auditRows, setAuditRows] = useState<Row[] | null>(null);
  const submitLock = useRef(false);
  const requestKeys = useRef(new WeakMap<HTMLFormElement, string>());
  const accounts = useMemo(() => overview.accounts.filter((a) => a.currency === currency), [overview.accounts, currency]);
  async function refresh() {
    const r = await call({ op: "overview" });
    if (r.data) setOverview(r.data as unknown as Overview);
    else setStatus(errorMessage(r.error));
  }
  async function loadTransactions(page = 1, currency = transactionCurrency) {
    const result = await call({ op:"list", page, pageSize:30, currency });
    if (result.data) {
      setTransactions(Array.isArray(result.data.rows) ? result.data.rows as Row[] : []);
      setTransactionPage(Number(result.data.page ?? 1));
      setTransactionTotal(Number(result.data.total ?? 0));
    } else setStatus(errorMessage(result.error));
  }
  async function reverseJournal(journalId: string) {
    const reason = window.prompt("هۆکاری تۆمارکردنی مامەڵەی پێچەوانە بنووسە");
    if (!reason || reason.trim().length < 3) return;
    if (!window.confirm("مامەڵەی پێچەوانە لە مێژووی دارایی تۆمار بکرێت؟")) return;
    setBusy(true);
    const result = await call({ op:"reverse", journalId, reason:reason.trim(), idempotencyKey:key() });
    setBusy(false);
    if (result.error) { setStatus(errorMessage(result.error)); return; }
    setStatus("مامەڵەی پێچەوانە بە سەرکەوتوویی تۆمار کرا");
    await refresh(); await loadTransactions(transactionPage);
  }
  async function loadAudit() {
    const result = await call({ op:"audit" });
    if (result.data) setAuditRows(Array.isArray(result.data.rows) ? result.data.rows as Row[] : []);
    else setStatus(errorMessage(result.error));
  }
  async function submit(event: FormEvent<HTMLFormElement>, op: string) {
    event.preventDefault();
    if (submitLock.current) return;
    submitLock.current = true;
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    setBusy(true); setStatus("");
    const data = Object.fromEntries(form.entries()) as Row;
    if (!window.confirm(op === "record" ? "ئەم مامەڵەیە بە داتای داخڵکراو تۆمار بکرێت؟" : "ئەم هەژمارە لەگەڵ باڵانسی سەرەتایی تۆمار بکرێت؟")) { setBusy(false); submitLock.current = false; return; }
    const idempotencyKey = requestKeys.current.get(formElement) ?? key();
    requestKeys.current.set(formElement, idempotencyKey);
    try {
      const result = await call({ ...data, op, idempotencyKey });
      if (result.error) { setStatus(errorMessage(result.error)); return; }
      setStatus("مامەڵەکە بە سەرکەوتوویی تۆمار کرا");
      formElement.reset(); requestKeys.current.delete(formElement);
      await refresh();
    } finally { setBusy(false); submitLock.current = false; }
  }
  async function getRate() {
    setBusy(true);
    const result = await call({ op: "rates", base: currency, quote: currency === "EUR" ? "USD" : "EUR" });
    setBusy(false);
    if (result.error) { setRate(null); setStatus(errorMessage(result.error)); return; }
    setRate((result.data as unknown as { rate: ReferenceRate }).rate);
    setStatus("");
  }
  async function getPairRate(base: string, quote: string) {
    setBusy(true);
    const result = await call({ op: "rates", base, quote });
    setBusy(false);
    if (result.error) { setRate(null); setStatus(errorMessage(result.error)); return; }
    setRate((result.data as unknown as { rate: ReferenceRate }).rate); setStatus("");
  }
  async function previewClose(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true);
    const period = String(new FormData(event.currentTarget).get("period") ?? "");
    const result = await call({ op: "previewClose", period });
    setBusy(false);
    if (result.error) { setStatus(errorMessage(result.error)); setPreview(null); return; }
    setPreview(result.data);
  }
  async function closeMonth() {
    if (!preview || preview.hasData !== true || preview.alreadyClosed === true) return;
    if (!window.confirm(`داخستنی حسابی مانگی ${label(preview.periodStart)}؟ ئەم کارە مێژووی دارایی قوفڵ دەکات.`)) return;
    setBusy(true);
    const result = await call({ op: "closeMonth", period: preview.periodStart, idempotencyKey: key() });
    setBusy(false);
    if (result.error) { setStatus(errorMessage(result.error)); return; }
    setStatus("تەسفیەکە داخرا و بە تۆماری نەگۆڕ تۆمار کرا"); setPreview(null); await refresh();
  }
  return (
    <div className="page flex flex-col gap-6 py-8" dir="auto">
      <nav aria-label="بەشە داراییەکان" className="flex flex-wrap gap-2">
        <a className={btnGhost} href="/dr">داشبۆرد</a><a className={btnGhost} href="/dr/crm">CRM</a>
      </nav>
      <p role="status" aria-live="polite" className="min-h-6 text-sm">{status}</p>
      <section className="grid gap-4 md:grid-cols-2 lg:grid-cols-3" aria-label="باڵانسەکان">
        {overview.balances.length ? overview.balances.map((b, i) => <article className={card} key={`${label(b.currency)}-${i}`}>
          <h2 className="text-lg font-bold" dir="ltr">{label(b.currency)}</h2>
          <dl className="mt-3 grid grid-cols-2 gap-3 text-sm">
            <dt>کاش</dt><dd className="text-end tabular-nums" dir="ltr">{label(b.cash)}</dd><dt>والێت</dt><dd className="text-end tabular-nums" dir="ltr">{label(b.wallet)}</dd>
            <dt>قەرزی کڕیاران</dt><dd className="text-end tabular-nums" dir="ltr">{label(b.receivables)}</dd><dt>قەرزی دابینکەران</dt><dd className="text-end tabular-nums" dir="ltr">{label(b.payables)}</dd>
          </dl>
        </article>) : <article className={`${card} md:col-span-2 lg:col-span-3`}><h2 className="font-bold">هیچ باڵانسێکی دارایی تۆمار نەکراوە</h2><p className="mt-1 text-sm text-muted">هەژمارێک دروست بکە و تەنها باڵانسی ڕاستەقینە تۆمار بکە.</p></article>}
      </section>

      <section className="grid gap-5 lg:grid-cols-2">
        <form className={`${card} grid gap-3`} onSubmit={(e) => submit(e, "createAccount")}>
          <h2 className="text-lg font-bold">دروستکردنی هەژمار</h2>
          <label>ناوی هەژمار<input name="name" className={controlClass} maxLength={120} required /></label>
          <div className="grid grid-cols-2 gap-3"><label>جۆر<select name="kind" className={controlClass}><option value="cash">کاشێر</option><option value="wallet">والێت</option><option value="receivable">قەرزی کڕیار</option><option value="payable">قەرزی دابینکەر</option></select></label>
            <label>دراو<select name="currency" className={controlClass}><option>EUR</option><option>USD</option><option>IQD</option></select></label></div>
          <label>ناوی کڕیار یان دابینکەر، ئەگەر پێویست بوو<input name="party" className={controlClass} maxLength={160} /></label>
          <label>باڵانسی سەرەتایی، تەنها بۆ کاش/والێت<input name="openingBalance" type="number" min="0" step="0.001" inputMode="decimal" className={controlClass} /></label>
          <button className={btnPrimary} disabled={busy}>دروستکردنی هەژمار</button>
        </form>

        <form className={`${card} grid gap-3`} onSubmit={(e) => submit(e, "record")}>
          <h2 className="text-lg font-bold">تۆمارکردنی داهات یان خەرجی</h2>
          <div className="grid grid-cols-2 gap-3"><label>جۆر<select name="kind" value={transactionKind} onChange={(e) => setTransactionKind(e.target.value)} className={controlClass}><option value="income">داهات</option><option value="expense">خەرجی</option><option value="transfer">گواستنەوەی نێوان هەژمارەکان</option><option value="credit_sale">فرۆشتنی قەرز</option><option value="purchase_credit">کڕینی قەرز</option><option value="debt_collection">وەرگرتنەوەی قەرز</option><option value="debt_payment">دانەوەی قەرز</option></select></label>
            <label>دراو<select value={currency} onChange={(e) => setCurrency(e.target.value)} className={controlClass}><option>EUR</option><option>USD</option><option>IQD</option></select></label></div>
          {transactionKind === "income" || transactionKind === "expense" || transactionKind === "debt_collection" || transactionKind === "debt_payment" ? <label>هەژماری کاش/والێت<select name="accountId" className={controlClass} required>{accounts.filter((a) => a.kind === "cash" || a.kind === "wallet").map((a) => <option key={label(a.id)} value={label(a.id)}>{label(a.name)} · {label(a.kind)}</option>)}</select></label> : null}
          {transactionKind === "transfer" ? <div className="grid gap-3 md:grid-cols-2"><label>لە هەژمار<select name="fromAccountId" className={controlClass} required>{accounts.filter((a) => a.kind === "cash" || a.kind === "wallet").map((a) => <option key={label(a.id)} value={label(a.id)}>{label(a.name)}</option>)}</select></label><label>بۆ هەژمار<select name="toAccountId" className={controlClass} required>{accounts.filter((a) => a.kind === "cash" || a.kind === "wallet").map((a) => <option key={label(a.id)} value={label(a.id)}>{label(a.name)}</option>)}</select></label></div> : null}
          {transactionKind === "credit_sale" || transactionKind === "purchase_credit" || transactionKind === "debt_collection" || transactionKind === "debt_payment" ? <label>هەژماری قەرز<select name="debtAccountId" className={controlClass} required>{accounts.filter((a) => a.kind === (transactionKind === "credit_sale" || transactionKind === "debt_collection" ? "receivable" : "payable")).map((a) => <option key={label(a.id)} value={label(a.id)}>{label(a.name)} · {label(a.party)}</option>)}</select></label> : null}
          <label>بڕ<input name="amount" type="number" min="0.001" step="0.001" inputMode="decimal" className={controlClass} required /></label>
          {transactionKind === "income" || transactionKind === "expense" ? <label>پۆل<select name="category" className={controlClass}>{transactionKind === "income" ? <><option value="sales">فرۆشتن / داهات</option><option value="other">داهاتی تر</option></> : <><option value="purchase">کڕین</option><option value="delivery">گەیاندن</option><option value="operating">خەرجی کارگێڕی</option></>}</select></label> : null}
          <label>هۆکار<input name="description" className={controlClass} maxLength={240} required /></label>
          <button className={btnPrimary} disabled={busy || (transactionKind === "credit_sale" && accounts.every((a) => a.kind !== "receivable")) || (transactionKind === "purchase_credit" && accounts.every((a) => a.kind !== "payable")) || ((transactionKind === "income" || transactionKind === "expense" || transactionKind === "transfer" || transactionKind === "debt_collection" || transactionKind === "debt_payment") && accounts.every((a) => a.kind !== "cash" && a.kind !== "wallet"))}>پێداچوونەوە و تۆمارکردن</button>
        </form>
      </section>

      <section className={`${card} grid gap-3`}>
        <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-lg font-bold">نرخی ڕێژەیی گۆڕینی دراو</h2><button className={btnGhost} type="button" onClick={getRate} disabled={busy}>وەرگرتنی نرخی نوێ</button></div>
        {rate ? <p className="text-sm" dir="auto">{rate.base} → {rate.quote}: <b dir="ltr">{rate.rate}</b> · بەرواری نرخ: <b dir="ltr">{rate.observedOn}</b> · وەرگیراوە: <b dir="ltr">{rate.fetchedAt.slice(0,16).replace("T"," ")}</b> · سەرچاوە: <a className="underline" href={rate.sourceUrl} target="_blank" rel="noreferrer">{rate.source}</a></p> : <p className="text-sm text-muted">نرخ تەنها کاتێک پیشان دەدرێت کە سەرچاوە بەردەست بێت؛ نرخی ڕێژەیی جیاوازە لە نرخی ڕاستەقینەی مامەڵە.</p>}
      </section>

      <form className={`${card} grid gap-3`} onSubmit={(e) => submit(e, "record")}>
        <h2 className="text-lg font-bold">گۆڕینەوەی دراو</h2>
        <div className="grid gap-3 md:grid-cols-2"><label>دراوی سەرچاوە<select name="sourceCurrency" value={exchangeFrom} className={controlClass} onChange={(e) => { setExchangeFrom(e.target.value); if (e.target.value !== exchangeTo) void getPairRate(e.target.value, exchangeTo); }}><option>EUR</option><option>USD</option><option>IQD</option></select></label>
          <label>دراوی ئامانج<select name="targetCurrency" value={exchangeTo} className={controlClass} onChange={(e) => { setExchangeTo(e.target.value); if (exchangeFrom !== e.target.value) void getPairRate(exchangeFrom, e.target.value); }}><option>EUR</option><option>USD</option><option>IQD</option></select></label></div>
        <div className="grid gap-3 md:grid-cols-2"><label>هەژماری دەرچوون<select name="fromAccountId" className={controlClass} required>{overview.accounts.filter((a) => ["cash","wallet"].includes(label(a.kind)) && a.currency === exchangeFrom).map((a) => <option key={label(a.id)} value={label(a.id)}>{label(a.name)} · {label(a.currency)}</option>)}</select></label>
          <label>هەژماری وەرگرتن<select name="toAccountId" className={controlClass} required>{overview.accounts.filter((a) => ["cash","wallet"].includes(label(a.kind)) && a.currency === exchangeTo).map((a) => <option key={label(a.id)} value={label(a.id)}>{label(a.name)} · {label(a.currency)}</option>)}</select></label></div>
        <div className="grid gap-3 md:grid-cols-2"><label>بڕی دراوی سەرچاوە<input name="amount" type="number" min="0.001" step="0.001" inputMode="decimal" className={controlClass} required /></label><label>کرێی گۆڕینەوە<input name="fee" type="number" min="0" step="0.001" inputMode="decimal" className={controlClass} defaultValue="0" /></label></div>
        <label>نرخی ڕاستەقینەی مامەڵە، بە پشتڕاستکردنەوەی خاوەن<input name="transactionRate" type="number" min="0.000000001" step="0.000000001" inputMode="decimal" defaultValue={rate?.rate ?? ""} className={controlClass} required /></label>
        <label>هۆکار<input name="description" className={controlClass} maxLength={240} required /></label>
        <input type="hidden" name="kind" value="exchange" /><input type="hidden" name="rateSource" value={rate ? "Frankfurter reference rate · owner confirmed" : "Owner-confirmed transaction rate"} />
        <input type="hidden" name="referenceRate" value={rate?.rate ?? ""} /><input type="hidden" name="rateObservedOn" value={rate?.observedOn ?? ""} /><input type="hidden" name="rateFetchedAt" value={rate?.fetchedAt ?? ""} /><input type="hidden" name="referenceUrl" value={rate?.sourceUrl ?? ""} />
        <p className="text-xs text-muted">نرخی سەرچاوەی ڕێژەیی بە تەنها بەکارناهێنرێت؛ خانەی نرخی مامەڵە پێویستە بە نرخی پشتڕاستکراو پڕ بکرێتەوە.</p>
        <button className={btnPrimary} disabled={busy}>پێداچوونەوە و تۆمارکردنی گۆڕینەوە</button>
      </form>

      <section className={`${card} grid gap-3`}>
        <h2 className="text-lg font-bold">پێشبینی و تەسفیەی مانگانە</h2>
        <form className="flex flex-wrap items-end gap-3" onSubmit={previewClose}><label>مانگ<input name="period" type="month" className={controlClass} required /></label><button className={btnGhost} disabled={busy}>پیشاندانی ڕاپۆرت</button></form>
        {preview ? <div className="grid gap-3"><p>مامەڵەکان: {label(preview.transactionCount)} · {preview.alreadyClosed ? "ئەم مانگە پێشتر داخراوە" : preview.hasData ? "داتای ڕاستەقینە هەیە" : "هیچ مامەڵەیەک نییە"}</p>
          {Array.isArray(preview.report) && preview.report.length ? <div className="overflow-x-auto"><table className="w-full min-w-full text-sm"><thead><tr><th>دراو</th><th>کاشی سەرەتا</th><th>والێتی سەرەتا</th><th>فرۆشتن</th><th>کڕین</th><th>داهات</th><th>خەرجی</th><th>قازانج/زیان</th><th>کاشی کۆتایی</th><th>والێتی کۆتایی</th></tr></thead><tbody>{(preview.report as Row[]).map((r) => <tr key={label(r.currency)}><td dir="ltr">{label(r.currency)}</td>{["openingCash","openingWallet","sales","purchases","income","expenses","profitLoss","closingCash","closingWallet"].map((k) => <td key={k} className="p-2 text-end tabular-nums" dir="ltr">{label(r[k])}</td>)}</tr>)}</tbody></table></div> : <p>ڕاپۆرتی ئەم مانگە بەتاڵە.</p>}
          {Array.isArray(preview.previousReport) && (preview.previousReport as Row[]).length ? <div className="grid gap-2"><h3 className="font-semibold">بەراوردی مانگی پێشوو · {label(preview.previousPeriod).slice(0,7)}</h3><div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr><th>دراو</th><th>قازانج/زیان</th><th>کاشی کۆتایی</th><th>والێتی کۆتایی</th></tr></thead><tbody>{(preview.previousReport as Row[]).map((r) => <tr key={label(r.currency)}><td dir="ltr">{label(r.currency)}</td>{["profitLoss","closingCash","closingWallet"].map((k) => <td key={k} className="p-2 text-end tabular-nums" dir="ltr">{label(r[k])}</td>)}</tr>)}</tbody></table></div></div> : null}
          {preview.hasData === true && preview.alreadyClosed !== true ? <button className={btnPrimary} type="button" disabled={busy} onClick={closeMonth}>پشتڕاستکردنەوە و داخستنی مانگ</button> : null}
          {Array.isArray(preview.report) && preview.report.length ? <button className={btnGhost} type="button" onClick={() => downloadCsv(preview)}>هەناردەکردنی CSV</button> : null}
          <button className={btnGhost} type="button" onClick={() => window.print()}>چاپ / PDF</button>
        </div> : null}
      </section>

      <section className={`${card} grid gap-3`}><h2 className="text-lg font-bold">مێژووی تەسفیە</h2>{overview.closures.length ? <ul className="grid gap-2">{overview.closures.map((c, i) => <li className="flex justify-between gap-2 border-b border-line py-2" key={label(c.id) || i}><span>{label(c.period_start)}</span><time dir="ltr">{label(c.created_at).slice(0,16).replace("T"," ")}</time></li>)}</ul> : <p className="text-sm text-muted">هێشتا هیچ تەسفیەیەک داخراو نییە.</p>}</section>

      <section className={`${card} grid gap-3`}><div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-lg font-bold">مێژووی مامەڵە داراییەکان</h2><label>فلتەری دراو<select className={controlClass} value={transactionCurrency} onChange={(e) => { setTransactionCurrency(e.target.value); void loadTransactions(1,e.target.value); }}><option value="">هەموو دراوەکان</option><option>EUR</option><option>USD</option><option>IQD</option></select></label></div>
        {transactions.length ? <ul className="grid gap-2">{transactions.map((j, i) => <li key={label(j.id) || i} className="flex flex-wrap items-center justify-between gap-2 border-b border-line py-2"><span>{label(j.description)} · {label(j.kind)} · {label(j.id).slice(0,8)}</span><div className="flex items-center gap-3"><time dir="ltr">{label(j.occurred_at).slice(0,16).replace("T"," ")}</time>{j.kind !== "reversal" && !j.reversal_of ? <button className="text-sm underline" type="button" disabled={busy} onClick={() => void reverseJournal(label(j.id))}>پێچەوانەکردنەوە</button> : null}</div></li>)}</ul> : <p className="text-sm text-muted">هێشتا هیچ مامەڵەیەک تۆمار نەکراوە.</p>}
        <div className="flex flex-wrap items-center gap-3"><button className={btnGhost} type="button" disabled={busy || transactionPage <= 1} onClick={() => void loadTransactions(transactionPage - 1)}>پێشوو</button><span dir="ltr">{transactionPage} / {Math.max(1,Math.ceil(transactionTotal / 30))}</span><button className={btnGhost} type="button" disabled={busy || transactionPage * 30 >= transactionTotal} onClick={() => void loadTransactions(transactionPage + 1)}>دواتر</button></div>
      </section>
      <section className={`${card} grid gap-3`}><div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-lg font-bold">Audit Log ـی دارایی</h2><button className={btnGhost} type="button" disabled={busy} onClick={() => void loadAudit()}>نوێکردنەوە</button></div>{auditRows ? auditRows.length ? <ul className="grid gap-2">{auditRows.map((row,i)=><li className="flex flex-wrap justify-between gap-2 border-b border-line py-2 text-sm" key={label(row.id)||i}><span>{label(row.action)} · {label(row.entity_id)} · {label(row.actor_id)}</span><time dir="ltr">{label(row.created_at).slice(0,16).replace("T"," ")}</time></li>)}</ul> : <p className="text-sm text-muted">هێشتا تۆماری audit نییە.</p> : <p className="text-sm text-muted">بۆ بینینی تۆمارە نەگۆڕەکانی گۆڕانکاری، نوێکردنەوە بکە.</p>}</section>
    </div>
  );
}

function errorMessage(code: string | null) {
  const messages: Record<string, string> = { forbidden:"دەستگەیشتنت بە ئەم بەشە نییە", "rates-unavailable":"سەرچاوەی نرخ ئێستا بەردەست نییە", "stale-reference-rate":"نرخی ڕێژەیی نوێ بووە؛ نرخی نوێ وەربگرە و دووبارە پشتڕاستی بکەرەوە", "invalid-amount":"بڕی پارە نادروستە", "invalid-precision":"ژمارەی خانەکانی دوای خاڵ لەگەڵ دراو ناگونجێت", "insufficient-balance":"باڵانس بەشی ئەم مامەڵەیە ناکات", duplicate:"ئەم مامەڵەیە پێشتر تۆمار کراوە", "period-closed":"مانگەکە داخراوە؛ پێویستە مامەڵەی پێچەوانە تۆمار بکرێت", "period-not-ended":"مانگ هێشتا تەواو نەبووە", "empty-period":"مانگی بەبێ مامەڵە داخراو ناکرێت", unavailable:"کێشە لە پەیوەندی یان داتابەیس هەیە" };
  return messages[code ?? ""] ?? "زانیاریی داخڵکراو پشکنینەوە پێویستە";
}

function downloadCsv(preview: Row) {
  const rows = Array.isArray(preview.report) ? preview.report as Row[] : [];
  if (!rows.length) return;
  const columns = ["currency","openingCash","openingWallet","sales","purchases","income","expenses","profitLoss","receivables","payables","closingCash","closingWallet","transactionCount"];
  const escape = (value: unknown) => `"${String(value ?? "").replaceAll('"', '""')}"`;
  const csv = [columns.join(","), ...rows.map((row) => columns.map((col) => escape(row[col])).join(","))].join("\r\n");
  const url = URL.createObjectURL(new Blob(["\ufeff", csv], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a"); link.href = url; link.download = `rl-finance-${label(preview.periodStart)}.csv`; link.click(); URL.revokeObjectURL(url);
}
