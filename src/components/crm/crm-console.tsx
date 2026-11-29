import { useCallback, useEffect, useState, type FormEvent, type ReactNode } from "react";
import { crmApi } from "@/lib/crm/api";
import { ENTITIES, SECTIONS, isSection, type EntityKey, type FieldDef, type SectionKey } from "@/lib/crm/config";
import { crmCopy, isCrmKey, type CrmCopy } from "@/lib/crm/copy";
import { formatMoney, PAGE_SIZE } from "@/lib/crm/rules";
import { btnGhost, btnPrimary, controlClass } from "@/components/field";
import { useI18n } from "@/lib/i18n";

type Rec = Record<string, unknown>;
export type CrmOverview = {
  customers: number; openDeals: number; activeAds: number; openTasks: number; openTickets: number; unread: number; overdue: number;
  pipeline: { currency: string; cents: number }[]; unpaid: { currency: string; cents: number }[];
  growth: { month: string; count: number }[];
  scheduler: { lastOkAt: string | null; lastJob: string | null; failed: number; health: "ok" | "stale" | "never" };
};
type Call = { ok: true; data: Rec } | { ok: false; error: string; field?: string };

async function call(data: Rec): Promise<Call> {
  try {
    const r = await crmApi({ data });
    if ("error" in r) return { ok: false, error: String(r.error), field: r.field };
    return { ok: true, data: JSON.parse(r.result) as Rec };
  } catch {
    return { ok: false, error: "unavailable" };
  }
}

const card = "rounded-2xl border border-line bg-surface p-4";
const stamp = (v: unknown) => (typeof v === "string" && v ? v.slice(0, 16).replace("T", " ") : "—");
const asRows = (v: unknown) => (Array.isArray(v) ? (v as Rec[]) : []);

function errorText(t: CrmCopy, error: string) {
  return error === "forbidden" ? t("forbidden") : isCrmKey(error) ? t(error) : t("unavailable");
}

/** The owner's CRM: twelve sections, one real database, one closed server API. */
export function CrmConsole({ initial }: { initial: CrmOverview }) {
  const { lang } = useI18n();
  const t = crmCopy(lang);
  const [section, setSection] = useState<SectionKey>("overview");
  useEffect(() => {
    const read = () => {
      const h = window.location.hash.slice(1);
      setSection(isSection(h) ? h : "overview");
    };
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, []);
  const go = (key: SectionKey) => {
    window.history.replaceState(null, "", key === "overview" ? window.location.pathname + window.location.search : `#${key}`);
    setSection(key);
  };
  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-6 px-[var(--gutter)] py-8">
      <nav aria-label={t("nav")} className="flex flex-wrap gap-2">
        {SECTIONS.map((key) => (
          <button key={key} type="button" aria-current={section === key ? "page" : undefined} className={section === key ? btnPrimary : btnGhost} onClick={() => go(key)}>
            {t(key)}
          </button>
        ))}
      </nav>
      <h2 className="text-2xl leading-tight font-bold">{t(section)}</h2>
      {section === "overview" ? <OverviewSection t={t} initial={initial} /> : null}
      {section === "businesses" ? <BusinessesSection t={t} /> : null}
      {section === "pipeline" ? <PipelineSection t={t} /> : null}
      {section === "automation" ? <AutomationSection t={t} /> : null}
      {section === "analytics" ? <AnalyticsSection t={t} /> : null}
      {section === "notifications" ? <NotificationsSection t={t} /> : null}
      {section === "audit" ? <AuditSection t={t} /> : null}
      {section === "customers" || section === "ads" || section === "invoices" || section === "tasks" || section === "tickets" ? <EntitySection key={section} t={t} entity={section} /> : null}
    </div>
  );
}

function Notice({ message }: { message: string }) {
  return <p role="status" aria-live="polite" className="min-h-5 text-sm">{message}</p>;
}

function Money({ rows, t }: { rows: { currency: string; cents: number }[]; t: CrmCopy }) {
  if (!rows.length) return <span>{t("none")}</span>;
  return <span dir="ltr">{rows.map((r) => formatMoney(r.cents, r.currency)).join(" · ")}</span>;
}

function Bars({ items, label }: { items: { label: string; value: number }[]; label: string }) {
  const max = Math.max(1, ...items.map((i) => i.value));
  return (
    <figure dir="ltr" className="m-0">
      <figcaption className="mb-2 text-sm font-bold">{label}</figcaption>
      <ul className="m-0 flex list-none flex-col gap-1 p-0">
        {items.map((i) => (
          <li key={i.label} className="grid grid-cols-[6rem_1fr_3rem] items-center gap-2 text-sm">
            <span className="truncate">{i.label}</span>
            <span className="h-3 rounded-full bg-line" aria-hidden="true">
              <span className="block h-3 rounded-full" style={{ width: `${(i.value / max) * 100}%`, background: "var(--color-accent, #d3151c)" }} />
            </span>
            <span className="text-end tabular-nums">{i.value}</span>
          </li>
        ))}
      </ul>
    </figure>
  );
}

function Pager({ t, page, total, onPage }: { t: CrmCopy; page: number; total: number; onPage: (p: number) => void }) {
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  return (
    <div className="flex items-center gap-3 text-sm">
      <button type="button" className={btnGhost} disabled={page <= 1} onClick={() => onPage(page - 1)}>{t("prev")}</button>
      <span dir="ltr">{page} / {pages}</span>
      <button type="button" className={btnGhost} disabled={page >= pages} onClick={() => onPage(page + 1)}>{t("next")}</button>
    </div>
  );
}

/** Loads one operation and reloads it on demand. */
function useLoad(op: Rec) {
  const [state, setState] = useState<{ loading: boolean; error: string | null; data: Rec | null }>({ loading: true, error: null, data: null });
  const key = JSON.stringify(op);
  const reload = useCallback(async () => {
    setState((s) => ({ ...s, loading: true }));
    const r = await call(JSON.parse(key) as Rec);
    setState(r.ok ? { loading: false, error: null, data: r.data } : { loading: false, error: r.error, data: null });
  }, [key]);
  useEffect(() => { void reload(); }, [reload]);
  return { ...state, reload };
}

function Loaded({ t, s, children }: { t: CrmCopy; s: { loading: boolean; error: string | null; data: Rec | null }; children: (data: Rec) => ReactNode }) {
  if (s.error) return <p role="alert" className="text-sm">{errorText(t, s.error)}</p>;
  if (!s.data) return <p className="text-sm text-muted">{t("loading")}</p>;
  return <>{children(s.data)}</>;
}

// ------------------------------------------------------------------------------------------------- sections

function OverviewSection({ t, initial }: { t: CrmCopy; initial: CrmOverview }) {
  const [o, setO] = useState(initial);
  const [msg, setMsg] = useState("");
  async function refresh() {
    const r = await call({ op: "overview" });
    if (r.ok) setO(r.data as unknown as CrmOverview);
    else setMsg(errorText(t, r.error));
  }
  const kpis: [string, ReactNode][] = [
    [t("kCustomers"), o.customers], [t("kOpenDeals"), o.openDeals], [t("kAds"), o.activeAds], [t("kTasks"), o.openTasks],
    [t("kTickets"), o.openTickets], [t("kUnread"), o.unread], [t("kOverdue"), o.overdue],
    [t("kPipeline"), <Money key="p" rows={o.pipeline} t={t} />], [t("kUnpaid"), <Money key="u" rows={o.unpaid} t={t} />],
  ];
  return (
    <div className="flex flex-col gap-6">
      <dl className="m-0 grid grid-cols-2 gap-3 sm:grid-cols-3">
        {kpis.map(([label, value]) => (
          <div key={label} className={card}>
            <dt className="text-sm text-muted">{label}</dt>
            <dd className="m-0 text-2xl font-bold tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
      <div className={card}><Bars label={t("growth")} items={o.growth.map((g) => ({ label: g.month, value: g.count }))} /></div>
      <div className={`${card} flex flex-wrap items-center justify-between gap-3 text-sm`}>
        <p className="m-0">{t("health")}: <strong>{t(`health.${o.scheduler.health}` as "health.ok")}</strong> · {t("lastRun")}: <span dir="ltr">{stamp(o.scheduler.lastOkAt)}</span> · {t("failedRuns")}: {o.scheduler.failed}</p>
        <button type="button" className={btnGhost} onClick={refresh}>{t("refresh")}</button>
      </div>
      <Notice message={msg} />
    </div>
  );
}

function BusinessesSection({ t }: { t: CrmCopy }) {
  const [page, setPage] = useState(1);
  const s = useLoad({ op: "businesses", page });
  return (
    <Loaded t={t} s={s}>
      {(d) => {
        const rows = asRows(d.rows);
        return (
          <div className="flex flex-col gap-3">
            {rows.length === 0 ? <p className={card}>{t("empty")}</p> : null}
            {rows.map((r) => (
              <div key={String(r.userId)} className={`${card} grid gap-1 text-sm sm:grid-cols-5`}>
                <strong>{String(r.displayName ?? "—")}</strong>
                <span>{t("bCity")}: {String(r.city ?? "—")}</span>
                <span dir="ltr">{t("bPhone")}: {String(r.phone ?? "—")}</span>
                <span>{t("bProducts")}: {String(r.products)} · {t("bApproved")}: {String(r.approvedProducts)}</span>
                <span>{t("status")}: {String(r.status)} · {t("bInCrm")}: {r.inCrm ? t("yes") : t("no")}</span>
              </div>
            ))}
            <Pager t={t} page={page} total={Number(d.total ?? 0)} onPage={setPage} />
          </div>
        );
      }}
    </Loaded>
  );
}

function PipelineSection({ t }: { t: CrmCopy }) {
  const s = useLoad({ op: "board" });
  const [msg, setMsg] = useState("");
  async function move(id: string, stage: string) {
    const r = await call({ op: "move", id, stage });
    setMsg(r.ok ? t("saved") : errorText(t, r.error));
    if (r.ok) await s.reload();
  }
  return (
    <div className="flex flex-col gap-6">
      <Loaded t={t} s={s}>
        {(d) => {
          const deals = asRows(d.deals);
          const stages = (d.stages as string[]) ?? [];
          return (
            <div className="grid gap-3 md:grid-cols-3">
              {stages.map((stage) => {
                const list = deals.filter((x) => x.stage === stage);
                return (
                  <section key={stage} aria-label={stage} className={`${card} flex flex-col gap-2`}>
                    <h3 className="text-sm font-bold">{stage} <span className="text-muted">({list.length})</span></h3>
                    {list.length === 0 ? <p className="m-0 text-sm text-muted">{t("empty")}</p> : null}
                    {list.map((deal) => (
                      <div key={String(deal.id)} className="flex flex-col gap-1 rounded-xl border border-line p-2 text-sm">
                        <strong className="break-words">{String(deal.title)}</strong>
                        <span dir="ltr">{formatMoney(Number(deal.valueCents ?? 0), String(deal.currency ?? "EUR"))}</span>
                        <select aria-label={`${t("moveTo")} — ${String(deal.title)}`} className={controlClass} value={String(deal.stage)} onChange={(e) => move(String(deal.id), e.target.value)}>
                          {stages.map((o) => <option key={o} value={o}>{o}</option>)}
                        </select>
                      </div>
                    ))}
                  </section>
                );
              })}
            </div>
          );
        }}
      </Loaded>
      <Notice message={msg} />
      <h3 className="text-xl font-bold">{t("kOpenDeals")}</h3>
      <EntitySection t={t} entity="deals" onChanged={s.reload} />
    </div>
  );
}

function AutomationSection({ t }: { t: CrmCopy }) {
  const s = useLoad({ op: "automation" });
  const r = useLoad({ op: "reports" });
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  async function act(data: Rec) {
    if (busy) return;
    setBusy(true);
    const res = await call(data);
    setMsg(res.ok ? t("saved") : errorText(t, res.error));
    setBusy(false);
    await Promise.all([s.reload(), r.reload()]);
  }
  return (
    <div className="flex flex-col gap-6">
      <Loaded t={t} s={s}>
        {(d) => {
          const sched = d.scheduler as CrmOverview["scheduler"];
          const jobs = (d.jobs as string[]) ?? [];
          const runs = asRows(d.runs);
          return (
            <>
              <div className={`${card} flex flex-col gap-3 text-sm`}>
                <p className="m-0">{t("health")}: <strong>{t(`health.${sched.health}` as "health.ok")}</strong> · {t("lastRun")}: <span dir="ltr">{stamp(sched.lastOkAt)}</span> · {t("failedRuns")}: {sched.failed}</p>
                <div className="flex flex-wrap gap-2">
                  <button type="button" className={btnPrimary} disabled={busy} onClick={() => act({ op: "runAll" })}>{t("runAll")}</button>
                  {jobs.map((job) => (
                    <button key={job} type="button" className={btnGhost} disabled={busy} onClick={() => act({ op: "runJob", job })}>
                      {t("run")}: {isCrmKey(`job.${job}`) ? t(`job.${job}` as "job.health.check") : job}
                    </button>
                  ))}
                </div>
              </div>
              <h3 className="text-xl font-bold">{t("runs")}</h3>
              {runs.length === 0 ? <p className={card}>{t("noRuns")}</p> : null}
              <div className="flex flex-col gap-2">
                {runs.map((run) => (
                  <div key={String(run.runKey)} className={`${card} grid gap-1 text-sm sm:grid-cols-4`}>
                    <strong dir="ltr">{String(run.runKey)}</strong>
                    <span>{t("status")}: {String(run.status)} · {t("attempts")}: {String(run.attempts)}</span>
                    <span dir="ltr">{t("startedAt")}: {stamp(run.startedAt)}</span>
                    <span dir="ltr" className="break-words">{run.error ? `${String(run.error)} · ${t("retryAt")}: ${stamp(run.nextRetryAt)}` : String(run.result ?? "")}</span>
                  </div>
                ))}
              </div>
            </>
          );
        }}
      </Loaded>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-xl font-bold">{t("reports")}</h3>
        <button type="button" className={btnGhost} disabled={busy} onClick={() => act({ op: "generateReports" })}>{t("generateReports")}</button>
      </div>
      <Loaded t={t} s={r}>
        {(d) => {
          const reports = asRows(d.reports);
          return reports.length === 0 ? <p className={card}>{t("noReports")}</p> : (
            <div className="flex flex-col gap-2">
              {reports.map((rep) => {
                const p = (rep.payload ?? {}) as Rec;
                return (
                  <div key={String(rep.key)} className={`${card} grid gap-1 text-sm sm:grid-cols-4`}>
                    <strong dir="ltr">{String(rep.key)}</strong>
                    <span>{t("kCustomers")}: {String(p.newCustomers ?? 0)}</span>
                    <span>{t("kOpenDeals")}: {String(p.newDeals ?? 0)}</span>
                    <span dir="ltr"><Money rows={(p.revenue as { currency: string; cents: number }[]) ?? []} t={t} /></span>
                  </div>
                );
              })}
            </div>
          );
        }}
      </Loaded>
      <Notice message={msg} />
    </div>
  );
}

function AnalyticsSection({ t }: { t: CrmCopy }) {
  const s = useLoad({ op: "analytics" });
  return (
    <Loaded t={t} s={s}>
      {(d) => {
        const stages = asRows(d.byStage), tickets = asRows(d.tickets), revenue = asRows(d.revenue);
        return (
          <div className="grid gap-4 md:grid-cols-2">
            <div className={card}><p className="m-0 text-sm text-muted">{t("winRate")}</p><p className="m-0 text-3xl font-bold">{d.winRate === null ? "—" : `${String(d.winRate)}%`}</p></div>
            <div className={card}><Bars label={t("growth")} items={asRows(d.growth).map((g) => ({ label: String(g.month), value: Number(g.count) }))} /></div>
            <div className={card}><Bars label={t("dealGrowth")} items={asRows(d.dealGrowth).map((g) => ({ label: String(g.month), value: Number(g.count) }))} /></div>
            <div className={card}>{stages.length ? <Bars label={t("byStage")} items={stages.map((x) => ({ label: String(x.stage), value: Number(x.count) }))} /> : <p className="m-0 text-sm">{t("empty")}</p>}</div>
            <div className={card}>{tickets.length ? <Bars label={t("ticketsByStatus")} items={tickets.map((x) => ({ label: String(x.status), value: Number(x.count) }))} /> : <p className="m-0 text-sm">{t("empty")}</p>}</div>
            <div className={card}>
              <p className="mb-2 text-sm font-bold">{t("revenue")}</p>
              {revenue.length === 0 ? <p className="m-0 text-sm">{t("empty")}</p> : revenue.map((x) => <p key={`${String(x.month)}${String(x.currency)}`} dir="ltr" className="m-0 text-sm">{String(x.month)} · {formatMoney(Number(x.cents), String(x.currency))}</p>)}
            </div>
          </div>
        );
      }}
    </Loaded>
  );
}

function NotificationsSection({ t }: { t: CrmCopy }) {
  const [page, setPage] = useState(1);
  const s = useLoad({ op: "notifications", page });
  async function act(data: Rec) {
    await call(data);
    await s.reload();
  }
  return (
    <Loaded t={t} s={s}>
      {(d) => {
        const rows = asRows(d.rows);
        return (
          <div className="flex flex-col gap-3">
            <div><button type="button" className={btnGhost} disabled={Number(d.unread) === 0} onClick={() => act({ op: "markAllRead" })}>{t("markAll")}</button></div>
            {rows.length === 0 ? <p className={card}>{t("empty")}</p> : null}
            {rows.map((n) => (
              <div key={String(n.id)} className={`${card} flex flex-wrap items-center justify-between gap-3 text-sm`}>
                <p className="m-0 min-w-0 break-words"><strong>{n.readAt ? "" : "● "}{String(n.kind)}</strong> · {String(n.title)} <span dir="ltr" className="text-muted">{stamp(n.createdAt)}</span></p>
                {n.readAt ? null : <button type="button" className={btnGhost} onClick={() => act({ op: "markRead", id: n.id })}>{t("markRead")}</button>}
              </div>
            ))}
            <Pager t={t} page={page} total={Number(d.total ?? 0)} onPage={setPage} />
          </div>
        );
      }}
    </Loaded>
  );
}

function AuditSection({ t }: { t: CrmCopy }) {
  const [page, setPage] = useState(1);
  const s = useLoad({ op: "audit", page });
  return (
    <Loaded t={t} s={s}>
      {(d) => {
        const rows = asRows(d.rows);
        return (
          <div className="flex flex-col gap-2">
            {rows.length === 0 ? <p className={card}>{t("empty")}</p> : null}
            {rows.map((a) => (
              <div key={String(a.id)} className={`${card} grid gap-1 text-sm sm:grid-cols-4`}>
                <strong>{String(a.action)} · {String(a.entity)}</strong>
                <span dir="ltr" className="break-all">{String(a.entityId)}</span>
                <span dir="ltr" className="break-all">{t("actor")}: {String(a.actorId)}</span>
                <span dir="ltr">{stamp(a.createdAt)}</span>
              </div>
            ))}
            <Pager t={t} page={page} total={Number(d.total ?? 0)} onPage={setPage} />
          </div>
        );
      }}
    </Loaded>
  );
}

// -------------------------------------------------------------------------------------------- entity CRUD

function toInput(def: FieldDef, value: unknown): string {
  if (value === null || value === undefined) return "";
  if (def.type === "money") return (Number(value) / 100).toFixed(2);
  if (def.type === "date") return typeof value === "string" ? value.slice(0, 10) : "";
  if (def.type === "datetime") return typeof value === "string" ? value.slice(0, 16) : "";
  return String(value);
}

function EntitySection({ t, entity, onChanged }: { t: CrmCopy; entity: EntityKey; onChanged?: () => void }) {
  const def = ENTITIES[entity];
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("");
  const [q, setQ] = useState("");
  const [applied, setApplied] = useState("");
  const s = useLoad({ op: "list", entity, page, status, q: applied });
  const [editing, setEditing] = useState<Rec | "new" | null>(null);
  const [confirm, setConfirm] = useState<string | null>(null);
  const [msg, setMsg] = useState("");
  const [bad, setBad] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setBad(null);
    const form = new FormData(e.currentTarget);
    const values: Rec = {};
    for (const f of def.fields) values[f.name] = String(form.get(f.name) ?? "");
    const id = editing && editing !== "new" ? String(editing.id) : "";
    const r = await call({ op: "save", entity, id, values });
    setBusy(false);
    if (!r.ok) {
      setBad(r.field ?? null);
      setMsg(errorText(t, r.error));
      return;
    }
    setMsg(t("saved"));
    setEditing(null);
    await s.reload();
    onChanged?.();
  }
  async function remove(id: string) {
    const r = await call({ op: "delete", entity, id });
    setConfirm(null);
    setMsg(r.ok ? t("deleted") : errorText(t, r.error));
    await s.reload();
    onChanged?.();
  }
  const label = (f: FieldDef) => t(`f.${f.name}` as "f.name");
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end gap-2">
        <label className="flex flex-col gap-1 text-sm">{t("f.status")}
          <select className={controlClass} value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
            <option value="">{t("all")}</option>
            {def.fields.find((f) => f.name === def.statusField)?.options?.map((o) => <option key={o} value={o}>{o}</option>)}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-sm">{t("search")}
          <input className={controlClass} value={q} maxLength={80} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { setApplied(q.trim()); setPage(1); } }} />
        </label>
        <button type="button" className={btnGhost} onClick={() => { setApplied(q.trim()); setPage(1); }}>{t("search")}</button>
        <button type="button" className={btnPrimary} onClick={() => { setBad(null); setEditing("new"); }}>{t("create")}</button>
      </div>
      {editing ? (
        <form key={editing === "new" ? "new" : String(editing.id)} onSubmit={submit} className={`${card} grid gap-3 sm:grid-cols-2`} aria-label={editing === "new" ? t("create") : t("edit")}>
          {def.fields.map((f) => {
            const current = editing === "new" ? undefined : editing[f.name];
            const common = { id: `crm-${entity}-${f.name}`, name: f.name, className: controlClass, required: f.required, "aria-invalid": bad === f.name ? true : undefined, defaultValue: toInput(f, current) };
            return (
              <label key={f.name} className={`flex flex-col gap-1 text-sm ${f.type === "textarea" ? "sm:col-span-2" : ""}`}>
                {label(f)}{f.required ? " *" : ""}
                {f.type === "select" ? (
                  <select {...common}>{f.options?.map((o) => <option key={o} value={o}>{o}</option>)}</select>
                ) : f.type === "textarea" ? (
                  <textarea {...common} rows={3} maxLength={f.max} />
                ) : (
                  <input {...common} type={f.type === "email" ? "email" : f.type === "date" ? "date" : f.type === "datetime" ? "datetime-local" : "text"} inputMode={f.type === "money" ? "decimal" : undefined} maxLength={f.max} dir={f.type === "text" || f.type === "textarea" ? "auto" : "ltr"} />
                )}
              </label>
            );
          })}
          <div className="flex gap-2 sm:col-span-2">
            <button type="submit" className={btnPrimary} disabled={busy}>{t("save")}</button>
            <button type="button" className={btnGhost} onClick={() => setEditing(null)}>{t("cancel")}</button>
          </div>
        </form>
      ) : null}
      <Notice message={msg} />
      <Loaded t={t} s={s}>
        {(d) => {
          const rows = asRows(d.rows);
          return (
            <div className="flex flex-col gap-2">
              {rows.length === 0 ? <p className={card}>{t("empty")}</p> : null}
              {rows.map((row) => {
                const id = String(row.id);
                return (
                  <div key={id} className={`${card} flex flex-wrap items-center justify-between gap-3 text-sm`}>
                    <div className="min-w-0">
                      <strong className="break-words">{String(row[def.titleField])}</strong>
                      <p className="m-0 text-muted">
                        {String(row[def.statusField])}
                        {def.columns.map((c) => {
                          const f = def.fields.find((x) => x.name === c);
                          const v = row[c];
                          if (!f || v === null || v === undefined || v === "") return null;
                          const shown = f.type === "money" ? formatMoney(Number(v), String(row.currency ?? "EUR")) : f.type === "date" || f.type === "datetime" ? stamp(v) : String(v);
                          return <span key={c} dir="ltr"> · {label(f)}: {shown}</span>;
                        })}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button type="button" className={btnGhost} onClick={() => { setBad(null); setEditing(row); }}>{t("edit")}</button>
                      {confirm === id ? (
                        <button type="button" className={btnPrimary} onClick={() => remove(id)}>{t("confirmDel")}</button>
                      ) : (
                        <button type="button" className={btnGhost} onClick={() => setConfirm(id)}>{t("del")}</button>
                      )}
                    </div>
                  </div>
                );
              })}
              <Pager t={t} page={page} total={Number(d.total ?? 0)} onPage={setPage} />
            </div>
          );
        }}
      </Loaded>
    </div>
  );
}
