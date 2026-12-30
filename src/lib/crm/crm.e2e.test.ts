import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { after, before, describe, it } from "node:test";
import type { Sql } from "../db.ts";
import { JOBS, runAll, runJob, schedulerState } from "./automation.server.ts";
import { manageCrm } from "./handlers.server.ts";
import { CrmError, analytics, deleteEntity, getEntity, listAudit, listBusinesses, listEntity, moveDeal, notify, overview, reportSnapshot, saveEntity, stageOfRequest } from "./service.server.ts";

const root = new URL("../../../", import.meta.url);
const NOW = new Date("2026-11-29T12:10:00Z");
const later = (minutes: number) => new Date(NOW.getTime() + minutes * 60_000);
const hours = (h: number) => later(h * 60);
const days = (d: number) => new Date(NOW.getTime() + d * 86_400_000);

let sql: Sql;
let close: () => Promise<void> = async () => undefined;

/** PGlite in CI. With CRM_TEST_DATABASE_URL set (local run against a real Postgres that already has the migrations) it uses `pg`. */
async function connect() {
  const url = process.env.CRM_TEST_DATABASE_URL;
  if (url) {
    const { Client, types } = await import("pg");
    const client = new Client({
      connectionString: url,
      types: { getTypeParser: ((oid: number, f?: "text" | "binary") => (oid === 20 ? Number : types.getTypeParser(oid, f as "text"))) as unknown as typeof types.getTypeParser },
    });
    await client.connect();
    close = () => client.end();
    return Object.assign(async (s: TemplateStringsArray, ...v: unknown[]) => {
      let text = s[0];
      for (let i = 0; i < v.length; i++) text += `$${i + 1}${s[i + 1]}`;
      return (await client.query(text, v)).rows;
    }, { query: async (text: string, params: unknown[] = []) => (await client.query(text, params)).rows }) as Sql;
  }
  const { PGlite } = await import("@electric-sql/pglite");
  const pg = new PGlite({ parsers: { 20: Number } });
  await pg.waitReady;
  for (const file of readdirSync(new URL("migrations/", root)).filter((n) => n.endsWith(".sql")).sort()) await pg.exec(readFileSync(new URL(`migrations/${file}`, root), "utf8"));
  close = () => pg.close();
  return Object.assign(async (s: TemplateStringsArray, ...v: unknown[]) => {
    let text = s[0];
    for (let i = 0; i < v.length; i++) text += `$${i + 1}${s[i + 1]}`;
    return (await pg.query(text, v)).rows;
  }, { query: async (text: string, params: unknown[] = []) => (await pg.query(text, params)).rows }) as Sql;
}

async function wipe() {
  await sql.query(`truncate crm_customers, crm_deals, crm_ads, crm_invoices, crm_tasks, crm_tickets, crm_notifications, crm_job_runs, crm_reports, crm_audit_log`);
  await sql.query(`delete from reports`);
  await sql.query(`delete from shipment_requests`);
  await sql.query(`delete from delivery_requests`);
  await sql.query(`delete from transport_requests`);
  await sql.query(`delete from user_roles where user_id = 'crm-seller'`);
}
const count = async (table: string, where = "true") => Number((await sql.query<{ n: number }>(`select count(*)::int as n from ${table} where ${where}`))[0].n);

before(async () => {
  sql = await connect();
  await sql.query(`insert into user_roles(user_id, role, status) values ('crm-owner','super_admin','approved'), ('crm-buyer','buyer','approved') on conflict do nothing`);
});
after(async () => close());

describe("records", () => {
  before(wipe);

  it("creates, updates, lists, searches and audits a customer", async () => {
    const empty = await overview(sql, NOW);
    assert.equal(empty.customers, 0);
    assert.deepEqual(empty.paid, []);
    assert.deepEqual(empty.unpaid, []);
    assert.deepEqual(empty.growth.map((g) => g.count), [0, 0, 0, 0, 0, 0]);
    const made = await saveEntity(sql, "crm-owner", "customers", null, { name: "  Ali Kareem ", email: "ALI@EXAMPLE.COM", status: "active", phone: "0750" }, NOW);
    assert.ok(made.created);
    const row = await getEntity(sql, "customers", made.id);
    assert.equal(row.name, "Ali Kareem");
    assert.equal(row.email, "ali@example.com");
    const upd = await saveEntity(sql, "crm-owner", "customers", made.id, { name: "Ali K.", status: "inactive" }, NOW);
    assert.equal(upd.created, false);
    assert.equal((await getEntity(sql, "customers", made.id)).status, "inactive");
    assert.equal((await listEntity(sql, "customers", { q: "ali" })).total, 1);
    assert.equal((await listEntity(sql, "customers", { q: "100%" })).total, 0);
    assert.equal((await listEntity(sql, "customers", { status: "active" })).total, 0);
    const audit = await listAudit(sql);
    assert.deepEqual(audit.rows.map((r) => r.action).sort(), ["create", "update"]);
  });

  it("rejects invalid input and forged fields, and reports duplicates", async () => {
    await assert.rejects(saveEntity(sql, "crm-owner", "customers", null, { name: "" }), (e) => e instanceof CrmError && e.code === "invalid" && e.field === "name");
    await assert.rejects(saveEntity(sql, "crm-owner", "deals", null, { title: "x", valueCents: "1.999" }), (e) => e instanceof CrmError && e.field === "valueCents");
    await assert.rejects(saveEntity(sql, "crm-owner", "ads", null, { title: "x", startsAt: "2026-12-02", endsAt: "2026-12-01" }), (e) => e instanceof CrmError && e.field === "endsAt");
    await saveEntity(sql, "crm-owner", "invoices", null, { number: "INV-1", amountCents: "10" });
    await assert.rejects(saveEntity(sql, "crm-owner", "invoices", null, { number: "INV-1" }), (e) => e instanceof CrmError && e.code === "duplicate");
    const forged = await saveEntity(sql, "crm-owner", "tasks", null, { title: "t", id: "forged", createdAt: "2001-01-01" });
    assert.notEqual(forged.id, "forged");
    await assert.rejects(getEntity(sql, "tasks", "does-not-exist"), (e) => e instanceof CrmError && e.code === "notfound");
  });

  it("moves deals through the pipeline and stamps the close time", async () => {
    const deal = await saveEntity(sql, "crm-owner", "deals", null, { title: "Cargo to Erbil", valueCents: "250.50", currency: "EUR" }, NOW);
    await moveDeal(sql, "crm-owner", deal.id, "won", NOW);
    const won = await getEntity(sql, "deals", deal.id);
    assert.equal(won.stage, "won");
    assert.equal(won.valueCents, 25050);
    assert.ok(won.closedAt instanceof Date);
    await moveDeal(sql, "crm-owner", deal.id, "proposal", NOW);
    assert.equal((await getEntity(sql, "deals", deal.id)).closedAt, null);
    await assert.rejects(moveDeal(sql, "crm-owner", deal.id, "nonsense"), (e) => e instanceof CrmError);
  });

  it("deletes with an audit row, and the audit log is immutable", async () => {
    const t = await saveEntity(sql, "crm-owner", "tasks", null, { title: "temp" });
    await deleteEntity(sql, "crm-owner", "tasks", t.id);
    await assert.rejects(getEntity(sql, "tasks", t.id), (e) => e instanceof CrmError);
    assert.ok((await listAudit(sql)).rows.some((r) => r.action === "delete" && r.entityId === t.id));
    await assert.rejects(sql.query(`update crm_audit_log set actor_id = 'x'`), /immutable/);
    await assert.rejects(sql.query(`delete from crm_audit_log`), /immutable/);
  });

  it("notifies once per dedupe key", async () => {
    assert.equal(await notify(sql, { kind: "k", title: "a", dedupeKey: "same" }), true);
    assert.equal(await notify(sql, { kind: "k", title: "a", dedupeKey: "same" }), false);
  });
});

/** The rate source as the scheduler sees it; no test touches the network. */
const realFetch = globalThis.fetch;
let fxAnswer: () => Response = () => Response.json([{ base: "EUR", quote: "IQD", rate: 1614.88, date: "2026-12-30" }]);
globalThis.fetch = (async () => fxAnswer()) as typeof fetch;
after(() => {
  globalThis.fetch = realFetch;
});

describe("automation", () => {
  before(wipe);

  it("exchange rate: stores rate, source and date, keeps the last valid rate on failure and on a jump, and the owner rate wins", async () => {
    const { loadRate } = await import("../fx/rate.server.ts");
    const auto = async () => {
      const { rate, source, date } = await loadRate(sql);
      return [rate, source, date];
    };
    assert.deepEqual(await auto(), [1520, "builtin", "2026-10-08"]);
    const day = (n: number) => new Date(Date.UTC(2027, 0, n, 7));
    assert.equal((await runJob(sql, "fx.update", day(1))).status, "ok");
    const stored = await sql.query<{ result: string }>(`select result from crm_job_runs where job = 'fx.update'`);
    assert.match(String(stored[0].result), /"source":"Frankfurter".*"fetchedAt":"2027-01-01/);
    assert.deepEqual(await auto(), [1614.88, "frankfurter", "2026-12-30"]);
    for (const [n, answer] of [
      [2, () => new Response("down", { status: 503 })],
      [3, () => Response.json([{ base: "EUR", quote: "IQD", rate: 0, date: "2027-01-03" }])],
      [4, () => Response.json([{ base: "EUR", quote: "IQD", rate: 5, date: "2027-01-04" }])],
    ] as const) {
      fxAnswer = answer;
      assert.equal((await runJob(sql, "fx.update", day(n))).status, "failed", String(n));
      assert.deepEqual(await auto(), [1614.88, "frankfurter", "2026-12-30"]);
    }
    fxAnswer = () => Response.json([{ base: "EUR", quote: "IQD", rate: 2400, date: "2027-01-05" }]);
    assert.equal((await runJob(sql, "fx.update", day(5))).status, "ok");
    assert.equal(await count("crm_notifications", "kind = 'fx.rejected'"), 1);
    assert.deepEqual(await auto(), [1614.88, "frankfurter", "2026-12-30"]);
    fxAnswer = () => Response.json([{ base: "EUR", quote: "IQD", rate: 1650.5, date: "2027-01-06" }]);
    assert.equal((await runJob(sql, "fx.update", day(6))).status, "ok");
    assert.deepEqual(await auto(), [1650.5, "frankfurter", "2027-01-06"]);
    await sql.query(`insert into bfm_settings (key, value, updated_by, updated_at) values ('fx.EUR', '1700000000'::jsonb, 'crm-owner', '2027-01-07T10:00:00Z')`);
    assert.deepEqual(await auto(), [1700, "owner", "2027-01-07"]);
    await sql.query(`update bfm_settings set value = null, revision = 2 where key = 'fx.EUR'`);
    assert.deepEqual(await auto(), [1650.5, "frankfurter", "2027-01-06"]);
    await wipe();
  });


  it("runs every job once per period, and a repeated tick changes nothing", async () => {
    const first = await runAll(sql, NOW);
    assert.equal(first.length, JOBS.length);
    assert.ok(first.every((o) => o.status === "ok"), JSON.stringify(first));
    const second = await runAll(sql, later(5));
    assert.ok(second.every((o) => o.status === "skipped"), JSON.stringify(second));
    assert.equal(await count("crm_job_runs"), JOBS.length);
    assert.equal(await count("crm_reports"), 3);
    const state = await schedulerState(sql, later(5));
    assert.equal(state.health, "ok");
    const next = await runAll(sql, hours(1));
    assert.equal(next.filter((o) => o.status === "ok").length, 5, "hourly jobs run again, daily/weekly/monthly do not");
  });

  it("overlapping triggers execute a job only once", async () => {
    await wipe();
    const outcomes = await Promise.all([1, 2, 3, 4].map(() => runJob(sql, "reports.daily", NOW)));
    assert.equal(outcomes.filter((o) => o.status === "ok").length, 1);
    assert.equal(await count("crm_reports"), 1);
  });

  it("announces an ending ad once, then expires it", async () => {
    await wipe();
    const ad = await saveEntity(sql, "crm-owner", "ads", null, { title: "Spring banner", status: "active", startsAt: "2026-11-01", endsAt: days(2).toISOString().slice(0, 10) }, NOW);
    await runJob(sql, "ads.expiry", NOW);
    await runJob(sql, "ads.expiry", hours(1));
    assert.equal(await count("crm_notifications", "kind = 'ad.expiring'"), 1);
    assert.equal((await getEntity(sql, "ads", ad.id)).status, "active");
    await runJob(sql, "ads.expiry", days(3));
    assert.equal((await getEntity(sql, "ads", ad.id)).status, "expired");
    assert.equal(await count("crm_notifications", "kind = 'ad.expired'"), 1);
  });

  it("reminds about due tasks once, and a changed reminder time is announced again", async () => {
    await wipe();
    const t = await saveEntity(sql, "crm-owner", "tasks", null, { title: "Call supplier", remindAt: "2026-11-29T09:00" }, NOW);
    await runJob(sql, "tasks.reminders", NOW);
    await runJob(sql, "tasks.reminders", hours(1));
    assert.equal(await count("crm_notifications", "kind = 'task.reminder'"), 1);
    await saveEntity(sql, "crm-owner", "tasks", t.id, { title: "Call supplier", remindAt: "2026-11-29T13:00" }, hours(1));
    await runJob(sql, "tasks.reminders", hours(2));
    assert.equal(await count("crm_notifications", "kind = 'task.reminder'"), 2);
    await saveEntity(sql, "crm-owner", "tasks", t.id, { title: "Call supplier", status: "done", remindAt: "2026-11-29T15:00" }, hours(2));
    await runJob(sql, "tasks.reminders", hours(4));
    assert.equal(await count("crm_notifications", "kind = 'task.reminder'"), 2, "a done task is never reminded");
  });

  it("flags overdue invoices once and leaves paid ones alone", async () => {
    await wipe();
    await saveEntity(sql, "crm-owner", "invoices", null, { number: "A-1", status: "sent", amountCents: "5", dueAt: "2026-11-20" }, NOW);
    await saveEntity(sql, "crm-owner", "invoices", null, { number: "A-2", status: "paid", amountCents: "5", dueAt: "2026-11-20" }, NOW);
    await saveEntity(sql, "crm-owner", "invoices", null, { number: "A-3", status: "sent", amountCents: "5", dueAt: "2026-12-20" }, NOW);
    const out = await runJob(sql, "invoices.overdue", NOW);
    assert.match(out.detail ?? "", /"flagged":1/);
    assert.equal(await count("crm_invoices", "status = 'overdue'"), 1);
    assert.equal(await count("crm_notifications", "kind = 'invoice.overdue'"), 1);
    assert.equal((await overview(sql, NOW)).overdue, 1);
  });

  it("brings R&L requests, sellers and reports into the CRM exactly once and keeps stages in step", async () => {
    await wipe();
    await sql.query(`insert into user_roles(user_id, role, status, display_name, city, phone) values ('crm-seller', 'seller', 'approved', 'Hawre Shop', 'Erbil', '0751')`);
    await sql.query(`insert into shipment_requests(id, user_id, kind, name, phone, payload, estimate_eur, status) values ('crm-req-1', 'crm-buyer', 'buy', 'Sara', '0770', '{}', 120, 'received')`);
    await sql.query(`insert into reports(id, user_id, subject, body) values ('crm-rep-1', 'crm-buyer', 'Late parcel', 'Where is it?')`);
    await runAll(sql, NOW);
    assert.equal(await count("crm_customers"), 2);
    assert.equal(await count("crm_deals"), 1);
    assert.equal(await count("crm_tickets"), 1);
    const deal = (await listEntity(sql, "deals")).rows[0];
    assert.equal(deal.stage, "lead");
    assert.equal(deal.valueCents, 12000);
    await runAll(sql, hours(1));
    assert.equal(await count("crm_customers"), 2);
    assert.equal(await count("crm_deals"), 1);
    assert.equal(await count("crm_tickets"), 1);
    assert.equal(await count("crm_notifications", "kind in ('business.new','request.new','ticket.new')"), 3);
    await sql.query(`update shipment_requests set status = 'delivered' where id = 'crm-req-1'`);
    await runJob(sql, "requests.sync", hours(2));
    assert.equal((await listEntity(sql, "deals")).rows[0].stage, "won");
    // A hand-edited deal is never overwritten by the sync.
    await sql.query(`update shipment_requests set status = 'cancelled' where id = 'crm-req-1'`);
    await moveDeal(sql, "crm-owner", String(deal.id), "negotiation", hours(3));
    await runJob(sql, "requests.sync", hours(3));
    assert.equal((await listEntity(sql, "deals")).rows[0].stage, "negotiation");
    assert.equal(stageOfRequest("in_transit"), "won");
    const biz = await listBusinesses(sql);
    assert.ok(biz.rows.some((b) => b.userId === "crm-seller" && b.inCrm === true));
  });

  it("recovers from a failing job: back-off, retry, success", async () => {
    await wipe();
    await sql.query(`alter table crm_reports rename to crm_reports_off`);
    const failed = await runJob(sql, "reports.daily", NOW);
    await sql.query(`alter table crm_reports_off rename to crm_reports`);
    assert.equal(failed.status, "failed");
    const run = (await sql.query<{ status: string; attempts: number; next_retry_at: Date | null }>(`select status, attempts, next_retry_at from crm_job_runs where run_key = $1`, [failed.runKey]))[0];
    assert.equal(run.status, "failed");
    assert.ok(run.next_retry_at);
    assert.ok((await sql.query(`select 1 from crm_notifications where kind = 'job.failed'`)).length === 1);
    assert.equal((await runJob(sql, "reports.daily", later(2))).status, "skipped", "too early to retry");
    const retried = await runJob(sql, "reports.daily", later(6));
    assert.equal(retried.status, "ok");
    assert.equal(retried.attempt, 2);
    assert.equal(await count("crm_reports"), 1);
  });

  it("takes over a crashed run after ten minutes, and the health check sees failures", async () => {
    await wipe();
    await sql.query(`insert into crm_job_runs(id, job, run_key, status, attempts, started_at) values ('x', 'reports.daily', 'reports.daily:2026-11-29', 'running', 1, $1)`, [NOW.toISOString()]);
    assert.equal((await runJob(sql, "reports.daily", later(5))).status, "skipped");
    assert.equal((await runJob(sql, "reports.daily", later(11))).status, "ok");
    await sql.query(`insert into crm_job_runs(id, job, run_key, status, attempts, started_at) values ('y', 'ads.expiry', 'ads.expiry:old', 'failed', 5, $1)`, [NOW.toISOString()]);
    const health = await runJob(sql, "health.check", later(12));
    assert.match(health.detail ?? "", /"failedJobs":1/);
  });
});

describe("statistics and the owner-only entry", () => {
  before(wipe);

  it("reports numbers for a period and analytics for the dashboard", async () => {
    await saveEntity(sql, "crm-owner", "customers", null, { name: "N" }, NOW);
    const deal = await saveEntity(sql, "crm-owner", "deals", null, { title: "D", valueCents: "10" }, NOW);
    await moveDeal(sql, "crm-owner", deal.id, "won", NOW);
    await saveEntity(sql, "crm-owner", "invoices", null, { number: "P-1", status: "paid", amountCents: "30", currency: "USD" }, NOW);
    const snap = await reportSnapshot(sql, days(-1), days(1));
    assert.equal(snap.newCustomers, 1);
    assert.equal(snap.dealsWon, 1);
    assert.deepEqual(snap.revenue, [{ currency: "USD", cents: 3000 }]);
    const dashboard = await overview(sql, NOW);
    assert.deepEqual(dashboard.paid, [{ currency: "USD", cents: 3000 }]);
    assert.deepEqual(dashboard.unpaid, []);
    const a = await analytics(sql, new Date());
    assert.equal(a.winRate, 100);
    assert.ok(a.byStage.some((s) => s.stage === "won"));
  });

  it("summarizes real request and delivery statuses without counting archived requests", async () => {
    await sql.query(`insert into shipment_requests(id, user_id, kind, name, phone, payload, status) values
      ('dash-new', 'crm-buyer', 'quote', 'New', '0770', '{}', 'received'),
      ('dash-pending', 'crm-buyer', 'quote', 'Pending', '0770', '{}', 'reviewing'),
      ('dash-active', 'crm-buyer', 'quote', 'Active', '0770', '{}', 'in_transit'),
      ('dash-done', 'crm-buyer', 'quote', 'Done', '0770', '{}', 'delivered'),
      ('dash-cancelled', 'crm-buyer', 'quote', 'Cancelled', '0770', '{}', 'cancelled')`);
    await sql.query(`update shipment_requests set archived_at = now() where id = 'dash-cancelled'`);
    await sql.query(`insert into delivery_requests(id, user_id, pickup, dropoff, item_desc, status) values
      ('dash-delivery-pending', 'crm-buyer', 'A', 'B', 'Box', 'requested'),
      ('dash-delivery-active', 'crm-buyer', 'A', 'B', 'Box', 'picked_up')`);
    await sql.query(`insert into transport_requests(id, user_id, origin, destination, load_desc, status) values
      ('dash-transport-done', 'crm-buyer', 'A', 'B', 'Load', 'delivered')`);
    await sql.query(`update delivery_requests set archived_at = now() where id = 'dash-delivery-pending'`);

    const data = await overview(sql, NOW);
    assert.deepEqual(data.requests, { all: 4, new: 1, pending: 1, active: 1, completed: 1, cancelled: 0 });
    assert.deepEqual(data.deliveries, { all: 2, pending: 0, active: 1, completed: 1, cancelled: 0 });
  });

  it("answers the owner and refuses everybody else, whatever they send", async () => {
    const ok = (await manageCrm(sql, "crm-owner", { op: "overview" })) as { customers: number; scheduler: { health: string } };
    assert.equal(ok.customers, 1);
    for (const user of ["crm-buyer", "nobody", ""]) await assert.rejects(manageCrm(sql, user, { op: "overview" }), /forbidden/);
    await assert.rejects(manageCrm(sql, "crm-owner", { op: "list", entity: "users" }), (e) => e instanceof CrmError);
    await assert.rejects(manageCrm(sql, "crm-owner", { op: "drop table" }), (e) => e instanceof CrmError);
    await assert.rejects(manageCrm(sql, "crm-owner", { op: "runJob", job: "rm -rf" }), (e) => e instanceof CrmError);
    const saved = (await manageCrm(sql, "crm-owner", { op: "save", entity: "customers", id: "", values: { name: "Via API" } })) as { id: string };
    const fetched = (await manageCrm(sql, "crm-owner", { op: "get", entity: "customers", id: saved.id })) as { row: { name: string } };
    assert.equal(fetched.row.name, "Via API");
    const run = (await manageCrm(sql, "crm-owner", { op: "runAll" })) as { outcomes: unknown[] };
    assert.equal(run.outcomes.length >= JOBS.length, true);
  });
});
