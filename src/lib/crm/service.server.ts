/**
 * R&L CRM data layer (Postgres through the shared `Sql` surface). Every statement is parameterised, table and column
 * names come only from the closed registry in config.ts, and every write commits together with its audit row.
 */
import type { Sql } from "../db.ts";
import { ENTITIES, columnOf } from "./config.ts";
import type { EntityKey } from "./config.ts";
import { PAGE_SIZE, applyDerived, crossCheck, lastMonths, parseEntityInput } from "./rules.ts";

export class CrmError extends Error {
  code: "invalid" | "notfound" | "duplicate" | "unavailable";
  field?: string;
  constructor(code: CrmError["code"], field?: string) {
    super(code);
    this.code = code;
    this.field = field;
  }
}

type Row = Record<string, unknown>;
const camel = (s: string) => s.replace(/_([a-z])/g, (_, c: string) => c.toUpperCase());
const toCamel = (row: Row): Row => Object.fromEntries(Object.entries(row).map(([k, v]) => [camel(k), v]));
const iso = (v: unknown) => (v instanceof Date ? v.toISOString() : v);
const newId = () => crypto.randomUUID();

export function isUniqueViolation(error: unknown): boolean {
  return typeof error === "object" && error !== null && (error as { code?: unknown }).code === "23505";
}
const like = (q: string) => `%${q.replace(/[\\%_]/g, (m) => `\\${m}`)}%`;

// ------------------------------------------------------------------------------------------------- entities

export async function listEntity(sql: Sql, entity: EntityKey, opts: { page?: number; status?: string; q?: string } = {}) {
  const def = ENTITIES[entity];
  const where: string[] = [];
  const params: unknown[] = [];
  if (opts.status) {
    params.push(opts.status);
    where.push(`${columnOf(def.statusField)} = $${params.length}`);
  }
  if (opts.q) {
    params.push(like(opts.q));
    where.push(`${columnOf(def.titleField)} ilike $${params.length} escape '\\'`);
  }
  const clause = where.length ? ` where ${where.join(" and ")}` : "";
  const page = Math.max(1, opts.page ?? 1);
  const total = Number((await sql.query<{ n: number }>(`select count(*)::int as n from ${def.table}${clause}`, params))[0]?.n ?? 0);
  const rows = await sql.query<Row>(`select * from ${def.table}${clause} order by created_at desc, id desc limit ${PAGE_SIZE} offset ${(page - 1) * PAGE_SIZE}`, params);
  return { rows: rows.map(toCamel), total, page, pageSize: PAGE_SIZE };
}

export async function getEntity(sql: Sql, entity: EntityKey, id: string) {
  if (typeof id !== "string" || !id || id.length > 80) throw new CrmError("invalid");
  const row = (await sql.query<Row>(`select * from ${ENTITIES[entity].table} where id = $1`, [id]))[0];
  if (!row) throw new CrmError("notfound");
  return toCamel(row);
}

/** Creates or updates one record from raw form values; validation, derived timestamps and the audit row included. */
export async function saveEntity(sql: Sql, actor: string, entity: EntityKey, id: string | null, input: Record<string, unknown>, now = new Date()) {
  const parsed = parseEntityInput(entity, { get: (name) => input[name] });
  if (!parsed.ok) throw new CrmError("invalid", parsed.field);
  const bad = crossCheck(entity, parsed.data);
  if (bad) throw new CrmError("invalid", bad);
  const def = ENTITIES[entity];
  const existing = id ? await getEntity(sql, entity, id) : null;
  const data = applyDerived(entity, parsed.data, existing, now);
  const entries = Object.entries(data);
  if (!entries.length) throw new CrmError("invalid");
  const params: unknown[] = [];
  const val = (v: unknown) => {
    params.push(iso(v));
    return `$${params.length}`;
  };
  const recordId = id ?? newId();
  const fields = JSON.stringify(entries.map(([k]) => k));
  try {
    let mutation: string;
    if (existing) {
      mutation = `update ${def.table} set ${entries.map(([k, v]) => `${columnOf(k)} = ${val(v)}`).join(", ")}, updated_at = now() where id = ${val(recordId)} returning id`;
    } else {
      // Keep creation timestamps deterministic with the operation clock (also used for derived fields).
      const cols = ["id", "created_at", ...entries.map(([k]) => columnOf(k))];
      const vals = [val(recordId), val(now), ...entries.map(([, v]) => val(v))];
      mutation = `insert into ${def.table} (${cols.join(", ")}) values (${vals.join(", ")}) returning id`;
    }
    const rows = await sql.query<{ id: string }>(
      `with changed as (${mutation}), logged as (
         insert into crm_audit_log (id, actor_id, entity, entity_id, action, fields)
         select ${val(newId())}, ${val(actor)}, ${val(def.auditEntity)}, changed.id, ${val(existing ? "update" : "create")}, ${val(fields)}::jsonb from changed returning id
       ) select changed.id from changed where exists (select 1 from logged)`,
      params,
    );
    if (!rows[0]) throw new CrmError("notfound");
    return { id: rows[0].id, created: !existing };
  } catch (error) {
    if (isUniqueViolation(error)) throw new CrmError("duplicate");
    throw error;
  }
}

export async function deleteEntity(sql: Sql, actor: string, entity: EntityKey, id: string) {
  const def = ENTITIES[entity];
  await getEntity(sql, entity, id);
  const rows = await sql.query<{ id: string }>(
    `with gone as (delete from ${def.table} where id = $1 returning id), logged as (
       insert into crm_audit_log (id, actor_id, entity, entity_id, action) select $2, $3, $4, gone.id, 'delete' from gone returning id
     ) select gone.id from gone where exists (select 1 from logged)`,
    [id, newId(), actor, def.auditEntity],
  );
  if (!rows[0]) throw new CrmError("notfound");
}

export async function moveDeal(sql: Sql, actor: string, id: string, stage: string, now = new Date()) {
  const deal = await getEntity(sql, "deals", id);
  if (!ENTITIES.deals.fields.find((f) => f.name === "stage")?.options?.includes(stage)) throw new CrmError("invalid", "stage");
  const closing = stage === "won" || stage === "lost";
  const closedAt = closing ? (deal.stage === stage && deal.closedAt instanceof Date ? deal.closedAt : now) : null;
  const rows = await sql.query<{ id: string }>(
    `with changed as (update crm_deals set stage = $2, closed_at = $3, updated_at = now() where id = $1 returning id), logged as (
       insert into crm_audit_log (id, actor_id, entity, entity_id, action, fields) select $4, $5, 'CrmDeal', changed.id, 'move', $6::jsonb from changed returning id
     ) select changed.id from changed where exists (select 1 from logged)`,
    [id, stage, iso(closedAt), newId(), actor, JSON.stringify(["stage"])],
  );
  if (!rows[0]) throw new CrmError("notfound");
}

// ---------------------------------------------------------------------------------------------- notifications

/** One notification per dedupeKey, ever. Returns true when this call created it. */
export async function notify(sql: Sql, n: { kind: string; title: string; body?: string | null; href?: string | null; dedupeKey: string }): Promise<boolean> {
  const rows = await sql.query<{ id: string }>(
    `insert into crm_notifications (id, kind, title, body, href, dedupe_key) values ($1, $2, $3, $4, $5, $6) on conflict (dedupe_key) do nothing returning id`,
    [newId(), n.kind, n.title.slice(0, 300), n.body ?? null, n.href ?? null, n.dedupeKey],
  );
  return rows.length === 1;
}

export async function listNotifications(sql: Sql, page = 1) {
  const total = Number((await sql.query<{ n: number }>(`select count(*)::int as n from crm_notifications`))[0]?.n ?? 0);
  const unread = Number((await sql.query<{ n: number }>(`select count(*)::int as n from crm_notifications where read_at is null`))[0]?.n ?? 0);
  const rows = await sql.query<Row>(`select * from crm_notifications order by created_at desc, id desc limit ${PAGE_SIZE} offset ${(Math.max(1, page) - 1) * PAGE_SIZE}`);
  return { rows: rows.map(toCamel), total, unread, page, pageSize: PAGE_SIZE };
}
export async function markRead(sql: Sql, id: string) {
  await sql.query(`update crm_notifications set read_at = now() where id = $1 and read_at is null`, [id]);
}
export async function markAllRead(sql: Sql) {
  await sql.query(`update crm_notifications set read_at = now() where read_at is null`);
}

export async function listAudit(sql: Sql, page = 1) {
  const total = Number((await sql.query<{ n: number }>(`select count(*)::int as n from crm_audit_log`))[0]?.n ?? 0);
  const rows = await sql.query<Row>(`select * from crm_audit_log order by created_at desc, id desc limit ${PAGE_SIZE} offset ${(Math.max(1, page) - 1) * PAGE_SIZE}`);
  return { rows: rows.map(toCamel), total, page, pageSize: PAGE_SIZE };
}

/** Records an owner action that is not a plain record write (a manual job run, a report generation). */
export async function auditAction(sql: Sql, actor: string, entity: string, entityId: string, action: "run", fields: string[] = []) {
  await sql.query(`insert into crm_audit_log (id, actor_id, entity, entity_id, action, fields) values ($1, $2, $3, $4, $5, $6::jsonb)`, [newId(), actor, entity, entityId, action, JSON.stringify(fields)]);
}

// ---------------------------------------------------------------------------------------- R&L data -> CRM

/** Deal stage that follows from the status of a customer request. */
export function stageOfRequest(status: string): string {
  switch (status) {
    case "received": return "lead";
    case "reviewing": return "qualified";
    case "quoted": return "proposal";
    case "accepted": return "negotiation";
    case "cancelled": return "lost";
    default: return "won"; // confirmed, purchased, in_transit, arrived, delivered
  }
}

const BATCH = 200;

/** Approved marketplace sellers become CRM leads, once each (unique user_ref). */
export async function syncSellers(sql: Sql) {
  const sellers = await sql.query<{ user_id: string; display_name: string | null; city: string | null; phone: string | null }>(
    `select user_id, display_name, city, phone from user_roles where role = 'seller' and status = 'approved' order by created_at desc limit ${BATCH}`,
  );
  let created = 0;
  for (const s of sellers) {
    const rows = await sql.query<{ id: string }>(
      `insert into crm_customers (id, name, phone, company, status, user_ref, notes) values ($1, $2, $3, $4, 'lead', $5, $6) on conflict (user_ref) do nothing returning id`,
      [newId(), (s.display_name?.trim() || "R&L seller").slice(0, 160), s.phone?.slice(0, 40) ?? null, (s.display_name?.trim() || null)?.slice(0, 160) ?? null, `seller:${s.user_id}`, s.city ? `City: ${s.city}` : null],
    );
    if (rows.length) {
      created++;
      await notify(sql, { kind: "business.new", title: s.display_name?.trim() || "R&L seller", href: "/dr/crm#customers", dedupeKey: `seller-new:${s.user_id}` });
    }
  }
  return { scanned: sellers.length, created };
}

/** Customer requests become customers and deals, support reports become tickets — each once (unique refs). */
export async function syncRequests(sql: Sql) {
  const requests = await sql.query<{ id: string; user_id: string; name: string; phone: string; email: string | null; status: string; estimate_eur: number | null; kind: string }>(
    `select id, user_id, name, phone, substring(payload from '"email":"([^"\\\\]{3,160})"') as email, status, estimate_eur, kind from shipment_requests order by created_at desc limit ${BATCH}`,
  );
  let customers = 0, deals = 0, advanced = 0;
  for (const r of requests) {
    const c = await sql.query<{ id: string }>(
      `insert into crm_customers (id, name, phone, email, status, user_ref) values ($1, $2, $3, $4, 'lead', $5) on conflict (user_ref) do nothing returning id`,
      [newId(), (r.name?.trim() || "R&L customer").slice(0, 160), r.phone?.slice(0, 40) ?? null, r.email, `user:${r.user_id}`],
    );
    if (c.length) customers++;
    const customer = (await sql.query<{ id: string }>(`select id from crm_customers where user_ref = $1`, [`user:${r.user_id}`]))[0]?.id ?? null;
    const stage = stageOfRequest(r.status);
    const closing = stage === "won" || stage === "lost";
    const d = await sql.query<{ id: string }>(
      `insert into crm_deals (id, title, customer_id, stage, value_cents, currency, closed_at, request_ref, notes) values ($1, $2, $3, $4, $5, 'EUR', $6, $7, $8) on conflict (request_ref) do nothing returning id`,
      [newId(), `${r.kind} · ${r.name}`.slice(0, 160), customer, stage, Math.max(0, Math.round((r.estimate_eur ?? 0) * 100)), closing ? new Date().toISOString() : null, `request:${r.id}`, null],
    );
    if (d.length) {
      deals++;
      await notify(sql, { kind: "request.new", title: `${r.kind} · ${r.name}`.slice(0, 160), href: "/dr/crm#pipeline", dedupeKey: `request-new:${r.id}` });
    } else {
      // Follow the request's status while nobody has edited the deal by hand (updated_at still equals created_at).
      const moved = await sql.query<{ id: string }>(
        `update crm_deals set stage = $2, closed_at = $3, updated_at = now() where request_ref = $1 and stage <> $2 and updated_at = created_at returning id`,
        [`request:${r.id}`, stage, closing ? new Date().toISOString() : null],
      );
      if (moved.length) advanced++;
    }
  }
  const reports = await sql.query<{ id: string; subject: string; body: string }>(`select id, subject, body from reports order by created_at desc limit ${BATCH}`);
  let tickets = 0;
  for (const rep of reports) {
    const t = await sql.query<{ id: string }>(
      `insert into crm_tickets (id, subject, body, status, priority, report_ref) values ($1, $2, $3, 'open', 'normal', $4) on conflict (report_ref) do nothing returning id`,
      [newId(), rep.subject.slice(0, 200), rep.body.slice(0, 4000), `report:${rep.id}`],
    );
    if (t.length) {
      tickets++;
      await notify(sql, { kind: "ticket.new", title: rep.subject.slice(0, 200), href: "/dr/crm#tickets", dedupeKey: `ticket-new:${rep.id}` });
    }
  }
  return { scanned: requests.length + reports.length, customers, deals, advanced, tickets };
}

// --------------------------------------------------------------------------------------------- statistics

const n = (v: unknown) => Number(v ?? 0);

export async function overview(sql: Sql, now = new Date()) {
  const one = async (text: string) => n((await sql.query<{ n: number }>(text))[0]?.n);
  const [customers, openDeals, activeAds, openTasks, openTickets, unread, overdue] = await Promise.all([
    one(`select count(*)::int as n from crm_customers`),
    one(`select count(*)::int as n from crm_deals where stage not in ('won','lost')`),
    one(`select count(*)::int as n from crm_ads where status = 'active'`),
    one(`select count(*)::int as n from crm_tasks where status = 'open'`),
    one(`select count(*)::int as n from crm_tickets where status in ('open','pending')`),
    one(`select count(*)::int as n from crm_notifications where read_at is null`),
    one(`select count(*)::int as n from crm_invoices where status = 'overdue'`),
  ]);
  const requestCounts = (await sql.query<{ all_total: number; new: number; pending: number; active: number; completed: number; cancelled: number }>(
    `select count(*)::int as all_total,
       count(*) filter (where status = 'received')::int as new,
       count(*) filter (where status in ('reviewing','quoted'))::int as pending,
       count(*) filter (where status in ('accepted','confirmed','purchased','in_transit','arrived'))::int as active,
       count(*) filter (where status = 'delivered')::int as completed,
       count(*) filter (where status = 'cancelled')::int as cancelled
     from shipment_requests where archived_at is null`,
  ))[0];
  const deliveryCounts = (await sql.query<{ all_total: number; pending: number; active: number; completed: number; cancelled: number }>(
    `select count(*)::int as all_total,
       count(*) filter (where status = 'requested')::int as pending,
       count(*) filter (where status in ('accepted','picked_up','on_the_way'))::int as active,
       count(*) filter (where status = 'delivered')::int as completed,
       count(*) filter (where status = 'cancelled')::int as cancelled
     from (
       select status from delivery_requests where archived_at is null
       union all
       select status from transport_requests where archived_at is null
     ) as jobs`,
  ))[0];
  const pipeline = await sql.query<{ currency: string; cents: number }>(`select currency, coalesce(sum(value_cents),0)::bigint as cents from crm_deals where stage not in ('won','lost') group by currency order by currency`);
  const paid = await sql.query<{ currency: string; cents: number }>(`select currency, coalesce(sum(amount_cents),0)::bigint as cents from crm_invoices where status = 'paid' group by currency order by currency`);
  const unpaid = await sql.query<{ currency: string; cents: number }>(`select currency, coalesce(sum(amount_cents),0)::bigint as cents from crm_invoices where status in ('sent','overdue') group by currency order by currency`);
  return {
    customers,
    openDeals,
    activeAds,
    openTasks,
    openTickets,
    unread,
    overdue,
    requests: {
      all: n(requestCounts?.all_total),
      new: n(requestCounts?.new),
      pending: n(requestCounts?.pending),
      active: n(requestCounts?.active),
      completed: n(requestCounts?.completed),
      cancelled: n(requestCounts?.cancelled),
    },
    deliveries: {
      all: n(deliveryCounts?.all_total),
      pending: n(deliveryCounts?.pending),
      active: n(deliveryCounts?.active),
      completed: n(deliveryCounts?.completed),
      cancelled: n(deliveryCounts?.cancelled),
    },
    pipeline: pipeline.map((r) => ({ currency: r.currency, cents: n(r.cents) })),
    paid: paid.map((r) => ({ currency: r.currency, cents: n(r.cents) })),
    unpaid: unpaid.map((r) => ({ currency: r.currency, cents: n(r.cents) })),
    growth: await monthlyCounts(sql, "crm_customers", "created_at", now),
  };
}

/** Records created per month for the last six months (zeros included). */
async function monthlyCounts(sql: Sql, table: "crm_customers" | "crm_deals", column: "created_at", now: Date) {
  const months = lastMonths(now, 6);
  const rows = await sql.query<{ m: string; n: number }>(
    `select to_char(date_trunc('month', ${column} at time zone 'UTC'), 'YYYY-MM') as m, count(*)::int as n from ${table} where ${column} >= $1 group by 1`,
    [months[0].toISOString()],
  );
  const by = new Map(rows.map((r) => [r.m, n(r.n)]));
  return months.map((d) => {
    const key = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
    return { month: key, count: by.get(key) ?? 0 };
  });
}

export async function pipelineBoard(sql: Sql) {
  const rows = await sql.query<Row>(`select * from crm_deals order by updated_at desc, id desc limit 400`);
  return rows.map(toCamel);
}

export async function analytics(sql: Sql, now = new Date()) {
  const byStage = await sql.query<{ stage: string; n: number; cents: number }>(`select stage, count(*)::int as n, coalesce(sum(value_cents),0)::bigint as cents from crm_deals group by stage`);
  const won = byStage.find((r) => r.stage === "won")?.n ?? 0;
  const lost = byStage.find((r) => r.stage === "lost")?.n ?? 0;
  const months = lastMonths(now, 6);
  const paid = await sql.query<{ m: string; currency: string; cents: number }>(
    `select to_char(date_trunc('month', paid_at at time zone 'UTC'), 'YYYY-MM') as m, currency, coalesce(sum(amount_cents),0)::bigint as cents from crm_invoices where status = 'paid' and paid_at >= $1 group by 1, 2 order by 1`,
    [months[0].toISOString()],
  );
  const tickets = await sql.query<{ status: string; n: number }>(`select status, count(*)::int as n from crm_tickets group by status`);
  return {
    byStage: byStage.map((r) => ({ stage: r.stage, count: n(r.n), cents: n(r.cents) })),
    winRate: won + lost === 0 ? null : Math.round((won / (won + lost)) * 100),
    revenue: paid.map((r) => ({ month: r.m, currency: r.currency, cents: n(r.cents) })),
    tickets: tickets.map((r) => ({ status: r.status, count: n(r.n) })),
    growth: await monthlyCounts(sql, "crm_customers", "created_at", now),
    dealGrowth: await monthlyCounts(sql, "crm_deals", "created_at", now),
  };
}

/** Numbers of one period, stored in crm_reports. */
export async function reportSnapshot(sql: Sql, from: Date, to: Date) {
  const range = [from.toISOString(), to.toISOString()];
  const one = async (text: string) => n((await sql.query<{ n: number }>(text, range))[0]?.n);
  const revenue = await sql.query<{ currency: string; cents: number }>(`select currency, coalesce(sum(amount_cents),0)::bigint as cents from crm_invoices where status = 'paid' and paid_at >= $1 and paid_at < $2 group by currency order by currency`, range);
  return {
    newCustomers: await one(`select count(*)::int as n from crm_customers where created_at >= $1 and created_at < $2`),
    newDeals: await one(`select count(*)::int as n from crm_deals where created_at >= $1 and created_at < $2`),
    dealsWon: await one(`select count(*)::int as n from crm_deals where stage = 'won' and closed_at >= $1 and closed_at < $2`),
    ticketsOpened: await one(`select count(*)::int as n from crm_tickets where created_at >= $1 and created_at < $2`),
    ticketsResolved: await one(`select count(*)::int as n from crm_tickets where resolved_at >= $1 and resolved_at < $2`),
    adsExpired: await one(`select count(*)::int as n from crm_ads where status = 'expired' and updated_at >= $1 and updated_at < $2`),
    revenue: revenue.map((r) => ({ currency: r.currency, cents: n(r.cents) })),
  };
}

export async function listReports(sql: Sql) {
  const rows = await sql.query<Row>(`select id, period, key, payload, created_at from crm_reports order by created_at desc limit 30`);
  return rows.map((r) => ({ ...toCamel(r), payload: safeJson(r.payload) }));
}
function safeJson(v: unknown) {
  try { return JSON.parse(String(v)); } catch { return null; }
}

/** Marketplace sellers with the number of products each has listed (business management). */
export async function listBusinesses(sql: Sql, page = 1) {
  const total = n((await sql.query<{ n: number }>(`select count(*)::int as n from user_roles where role = 'seller'`))[0]?.n);
  const rows = await sql.query<Row>(
    `select r.user_id, r.display_name, r.city, r.phone, r.status, r.created_at,
       (select count(*)::int from products p where p.owner_id = r.user_id) as products,
       (select count(*)::int from products p where p.owner_id = r.user_id and p.status = 'approved') as approved_products,
       exists (select 1 from crm_customers c where c.user_ref = 'seller:' || r.user_id) as in_crm
     from user_roles r where r.role = 'seller' order by r.created_at desc, r.user_id limit ${PAGE_SIZE} offset ${(Math.max(1, page) - 1) * PAGE_SIZE}`,
  );
  return { rows: rows.map(toCamel), total, page, pageSize: PAGE_SIZE };
}
