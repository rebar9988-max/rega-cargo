/**
 * R&L CRM automation. Every job is idempotent twice over: its work is guarded by unique keys (one customer per
 * user_ref, one notification per dedupe_key, one report per period) and every run is claimed through the unique
 * run_key (job + period), so two overlapping cron triggers can never execute the same job for the same period.
 * No AI and no paid service is involved anywhere.
 */
import type { Sql } from "../db.ts";
import { AD_EXPIRY_NOTICE_DAYS, MAX_JOB_ATTEMPTS, adHasExpired, adNeedsExpiryNotice, cronHealth, dayKey, hourKey, invoiceIsOverdue, isStaleRunning, isoWeekKey, monthKey, nextRetryAt, startOfUtcDay, startOfUtcMonth } from "./rules.ts";
import { updateRate } from "../fx/rate.server.ts";
import { notify, reportSnapshot, syncRequests, syncSellers } from "./service.server.ts";

export const JOBS = ["businesses.sync", "requests.sync", "ads.expiry", "tasks.reminders", "invoices.overdue", "reports.daily", "reports.weekly", "reports.monthly", "health.check", "fx.update"] as const;
export type JobName = (typeof JOBS)[number];
type JobFn = (sql: Sql, now: Date) => Promise<Record<string, number | string>>;
type Row = Record<string, unknown>;

/** The period of a job: one successful run per period (the run key). */
export function periodKey(job: JobName, now: Date): string {
  switch (job) {
    case "reports.daily":
    case "invoices.overdue":
      return dayKey(now);
    case "reports.weekly":
      return isoWeekKey(now);
    case "reports.monthly":
      return monthKey(now);
    // Four checks a day: the source publishes once a day at varying times.
    case "fx.update":
      return `${dayKey(now)}Q${Math.floor(now.getUTCHours() / 6) + 1}`;
    default:
      return hourKey(now);
  }
}

const BATCH = 200;
const iso = (d: Date) => d.toISOString();
const asDate = (v: unknown): Date | null => (v instanceof Date ? v : typeof v === "string" ? new Date(v) : null);

async function storeReport(sql: Sql, period: "daily" | "weekly" | "monthly", id: string, from: Date, to: Date, now: Date) {
  const key = `${period}:${id}`;
  const payload = JSON.stringify({ from: iso(from), to: iso(to), generatedAt: iso(now), ...(await reportSnapshot(sql, from, to)) });
  const rows = await sql.query(`insert into crm_reports (id, period, key, payload) values ($1, $2, $3, $4) on conflict (key) do nothing returning id`, [crypto.randomUUID(), period, key, payload]);
  return { report: key, created: rows.length };
}

const JOB_FNS: Record<JobName, JobFn> = {
  /** New approved sellers become CRM leads, once. */
  "businesses.sync": (sql) => syncSellers(sql),

  /** Customer requests become deals, reports become tickets, once each; deal stages follow the request status. */
  "requests.sync": (sql) => syncRequests(sql),

  /** Announces advertisements once before they end, and marks the ones that ended as expired. */
  "ads.expiry": async (sql, now) => {
    const soon = iso(new Date(now.getTime() + AD_EXPIRY_NOTICE_DAYS * 86_400_000));
    const ads = await sql.query<Row>(`select id, title, status, ends_at, expiry_notified_at from crm_ads where status = 'active' and ends_at is not null and ends_at <= $1 limit ${BATCH}`, [soon]);
    let notices = 0, expired = 0;
    for (const row of ads) {
      const ad = { status: String(row.status), endsAt: asDate(row.ends_at), expiryNotifiedAt: asDate(row.expiry_notified_at) };
      const id = String(row.id), title = String(row.title);
      if (adHasExpired(ad, now)) {
        const changed = await sql.query(`update crm_ads set status = 'expired', updated_at = now() where id = $1 and status = 'active' returning id`, [id]);
        if (changed.length) {
          await notify(sql, { kind: "ad.expired", title, href: `/dr/crm#ads`, dedupeKey: `ad-expired:${id}` });
          expired++;
        }
      } else if (adNeedsExpiryNotice(ad, now)) {
        if (await notify(sql, { kind: "ad.expiring", title, body: ad.endsAt ? iso(ad.endsAt) : null, href: `/dr/crm#ads`, dedupeKey: `ad-expiring:${id}` })) notices++;
        await sql.query(`update crm_ads set expiry_notified_at = $2 where id = $1 and expiry_notified_at is null`, [id, iso(now)]);
      }
    }
    return { checked: ads.length, notices, expired };
  },

  /** Reminds about open tasks whose reminder time has come, once per reminder time. */
  "tasks.reminders": async (sql, now) => {
    const tasks = await sql.query<Row>(`select id, title, remind_at from crm_tasks where status = 'open' and remind_at is not null and remind_at <= $1 and reminder_sent_at is null limit ${BATCH}`, [iso(now)]);
    let sent = 0;
    for (const t of tasks) {
      const at = asDate(t.remind_at)?.getTime() ?? 0;
      if (await notify(sql, { kind: "task.reminder", title: String(t.title), href: `/dr/crm#tasks`, dedupeKey: `task-reminder:${String(t.id)}:${at}` })) sent++;
      await sql.query(`update crm_tasks set reminder_sent_at = $2 where id = $1 and reminder_sent_at is null`, [String(t.id), iso(now)]);
    }
    return { checked: tasks.length, sent };
  },

  /** Sent invoices past their due date become overdue (payment follow-up; nothing is charged). */
  "invoices.overdue": async (sql, now) => {
    const invoices = await sql.query<Row>(`select id, number, status, due_at from crm_invoices where status = 'sent' and due_at is not null and due_at < $1 limit ${BATCH}`, [iso(now)]);
    let flagged = 0;
    for (const inv of invoices) {
      if (!invoiceIsOverdue({ status: String(inv.status), dueAt: asDate(inv.due_at) }, now)) continue;
      const changed = await sql.query(`update crm_invoices set status = 'overdue', updated_at = now() where id = $1 and status = 'sent' returning id`, [String(inv.id)]);
      if (changed.length) {
        flagged++;
        await notify(sql, { kind: "invoice.overdue", title: String(inv.number), href: `/dr/crm#invoices`, dedupeKey: `invoice-overdue:${String(inv.id)}` });
      }
    }
    return { checked: invoices.length, flagged };
  },

  "reports.daily": (sql, now) => storeReport(sql, "daily", dayKey(now), new Date(startOfUtcDay(now).getTime() - 86_400_000), startOfUtcDay(now), now),
  "reports.weekly": (sql, now) => storeReport(sql, "weekly", isoWeekKey(now), new Date(now.getTime() - 7 * 86_400_000), now, now),
  "reports.monthly": (sql, now) => storeReport(sql, "monthly", monthKey(now), startOfUtcMonth(new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 1, 1))), startOfUtcMonth(now), now),

  /** Refreshes the EUR -> IQD rate. On failure or an abnormal jump the last valid rate stays in use. */
  "fx.update": async (sql, now) => {
    const result = await updateRate(sql, now);
    if ("rejected" in result)
      await notify(sql, { kind: "fx.rejected", title: `EUR/IQD ${result.seen}`, body: `kept ${result.kept}`, href: "/dr", dedupeKey: `fx-rejected:${dayKey(now)}` });
    return result;
  },

  /** Proves the database answers and notices a silent scheduler or failing jobs. */
  "health.check": async (sql, now) => {
    const failed = Number((await sql.query<{ n: number }>(`select count(*)::int as n from crm_job_runs where status = 'failed' and next_retry_at is null`))[0]?.n ?? 0);
    const last = (await sql.query<{ finished_at: Date | null }>(`select finished_at from crm_job_runs where status = 'ok' and job <> 'health.check' order by finished_at desc limit 1`))[0];
    const state = cronHealth(asDate(last?.finished_at), now, 2 * 3_600_000);
    if (failed > 0) await notify(sql, { kind: "job.failing", title: String(failed), href: "/dr/crm#automation", dedupeKey: `job-failing:${dayKey(now)}:${failed}` });
    return { database: "ok", failedJobs: failed, scheduler: state };
  },
};

export type RunOutcome = { job: JobName; runKey: string; status: "ok" | "failed" | "skipped"; attempt: number; detail?: string };

async function execute(sql: Sql, job: JobName, runKey: string, attempt: number, now: Date): Promise<RunOutcome> {
  try {
    const result = await JOB_FNS[job](sql, now);
    await sql.query(`update crm_job_runs set status = 'ok', result = $2, finished_at = now(), error = null, next_retry_at = null where run_key = $1`, [runKey, JSON.stringify(result)]);
    return { job, runKey, status: "ok", attempt, detail: JSON.stringify(result) };
  } catch (error) {
    const message = (error instanceof Error ? error.message : String(error)).slice(0, 500);
    console.error("[crm] job failed", job, runKey, attempt, message);
    const retry = nextRetryAt(now, attempt);
    await sql.query(`update crm_job_runs set status = 'failed', error = $2, finished_at = now(), next_retry_at = $3 where run_key = $1`, [runKey, message, retry ? iso(retry) : null]).catch(() => undefined);
    await notify(sql, { kind: "job.failed", title: job, body: message, href: "/dr/crm#automation", dedupeKey: `job-failed:${runKey}:${attempt}` }).catch(() => undefined);
    return { job, runKey, status: "failed", attempt, detail: message };
  }
}

/**
 * Runs one job for the period of `now`, exactly once: the run row is the lock. A finished or currently running job
 * is skipped; a failed one is retried only after its back-off and at most MAX_JOB_ATTEMPTS times; a "running" row
 * that never finished (crashed Worker) is taken over after STALE_RUNNING_MS.
 */
export async function runJob(sql: Sql, job: JobName, now = new Date(), opts: { force?: boolean } = {}): Promise<RunOutcome> {
  const runKey = `${job}:${periodKey(job, now)}`;
  const created = await sql.query(`insert into crm_job_runs (id, job, run_key, status, attempts, started_at) values ($1, $2, $3, 'running', 1, $4) on conflict (run_key) do nothing returning id`, [crypto.randomUUID(), job, runKey, iso(now)]);
  if (created.length) return execute(sql, job, runKey, 1, now);
  const run = (await sql.query<Row>(`select status, attempts, next_retry_at, started_at from crm_job_runs where run_key = $1`, [runKey]))[0];
  if (!run) return { job, runKey, status: "skipped", attempt: 0, detail: "gone" };
  const attempts = Number(run.attempts), status = String(run.status);
  if (status === "ok") return { job, runKey, status: "skipped", attempt: attempts, detail: "done" };
  const retryAt = asDate(run.next_retry_at), startedAt = asDate(run.started_at);
  const retryDue = status === "failed" && retryAt !== null && retryAt.getTime() <= now.getTime();
  const stale = status === "running" && startedAt !== null && isStaleRunning(startedAt, now);
  const forced = Boolean(opts.force) && status === "failed" && attempts < MAX_JOB_ATTEMPTS;
  if (!(retryDue || stale || forced)) return { job, runKey, status: "skipped", attempt: attempts, detail: status };
  // Compare-and-set on the previous attempt number: only one of several concurrent triggers wins.
  const claimed = await sql.query(`update crm_job_runs set status = 'running', attempts = attempts + 1, started_at = $4, error = null, next_retry_at = null where run_key = $1 and attempts = $2 and status = $3 returning id`, [runKey, attempts, status, iso(now)]);
  if (claimed.length !== 1) return { job, runKey, status: "skipped", attempt: attempts, detail: "claimed-elsewhere" };
  return execute(sql, job, runKey, attempts + 1, now);
}

async function retryRun(sql: Sql, job: JobName, runKey: string, attempts: number, now: Date): Promise<RunOutcome> {
  const claimed = await sql.query(`update crm_job_runs set status = 'running', attempts = attempts + 1, started_at = $3, next_retry_at = null where run_key = $1 and attempts = $2 and status = 'failed' returning id`, [runKey, attempts, iso(now)]);
  if (claimed.length !== 1) return { job, runKey, status: "skipped", attempt: attempts, detail: "claimed-elsewhere" };
  return execute(sql, job, runKey, attempts + 1, now);
}

/** One scheduler tick: every job (each guarded by its period) plus the retry of failed runs that are due. */
export async function runAll(sql: Sql, now = new Date()): Promise<RunOutcome[]> {
  const out: RunOutcome[] = [];
  for (const job of JOBS) out.push(await runJob(sql, job, now));
  const due = await sql.query<Row>(`select job, run_key, attempts from crm_job_runs where status = 'failed' and next_retry_at is not null and next_retry_at <= $1 limit 20`, [iso(now)]);
  for (const run of due) {
    const runKey = String(run.run_key);
    if (out.some((o) => o.runKey === runKey)) continue;
    const job = JOBS.find((j) => j === run.job);
    if (job) out.push(await retryRun(sql, job, runKey, Number(run.attempts), now));
  }
  return out;
}

export async function recentRuns(sql: Sql, take = 40) {
  const rows = await sql.query<Row>(`select job, run_key, status, attempts, result, error, next_retry_at, started_at, finished_at from crm_job_runs order by started_at desc limit ${Math.min(take, 100)}`);
  return rows.map((r) => ({ job: String(r.job), runKey: String(r.run_key), status: String(r.status), attempts: Number(r.attempts), result: r.result ? String(r.result) : null, error: r.error ? String(r.error) : null, nextRetryAt: r.next_retry_at, startedAt: r.started_at, finishedAt: r.finished_at }));
}

export async function schedulerState(sql: Sql, now = new Date()) {
  const last = (await sql.query<{ finished_at: Date | null; job: string }>(`select finished_at, job from crm_job_runs where status = 'ok' order by finished_at desc limit 1`))[0];
  const failed = Number((await sql.query<{ n: number }>(`select count(*)::int as n from crm_job_runs where status = 'failed'`))[0]?.n ?? 0);
  const lastOkAt = asDate(last?.finished_at);
  return { lastOkAt, lastJob: last?.job ?? null, failed, health: cronHealth(lastOkAt, now, 45 * 60_000) };
}
