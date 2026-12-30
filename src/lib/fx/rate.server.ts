/** Reads and refreshes the EUR -> IQD rate. Uses existing tables only (no migration). */
import type { Sql } from "../db.ts";
import { fetchReferenceRates } from "../finance/ledger.ts";
import {
  BUILTIN_RATE,
  judgeRate,
  parseOwnerRate,
  parseStoredRate,
  validDate,
  type EurIqdRate,
} from "./rate.ts";

/** Run history of the scheduler: every successful run keeps rate, source and timestamps. */
export async function lastAutoRate(sql: Sql): Promise<EurIqdRate | null> {
  const rows = await sql.query<{ result: unknown }>(
    `select result from crm_job_runs where job = 'fx.update' and status = 'ok' and result::text like '%"rate"%' order by finished_at desc limit 5`,
  );
  for (const row of rows) {
    const rate = parseStoredRate(row.result);
    if (rate) return rate;
  }
  return null;
}

async function ownerRate(sql: Sql): Promise<EurIqdRate | null> {
  const rows = await sql.query<{ value: unknown; updated_at: unknown }>(
    `select value, updated_at from bfm_settings where key = 'fx.EUR'`,
  );
  return rows[0] ? parseOwnerRate(rows[0].value, rows[0].updated_at) : null;
}

/** The rate to show and calculate with. A missing table or a failed read falls through to the next source. */
export async function loadRate(sql: Sql): Promise<EurIqdRate> {
  return (
    (await ownerRate(sql).catch(() => null)) ??
    (await lastAutoRate(sql).catch(() => null)) ??
    BUILTIN_RATE
  );
}

/**
 * One scheduled update. A failed or invalid answer throws (the run is recorded as failed and
 * retried, the last valid rate stays in use); an abnormal jump is recorded without a `rate`,
 * so it is never used either.
 */
export async function updateRate(
  sql: Sql,
  now: Date,
  fetcher: typeof fetch = globalThis.fetch,
): Promise<Record<string, number | string>> {
  const [row] = await fetchReferenceRates("EUR", ["IQD"], fetcher);
  const next = Number(row.rate);
  const last = (await lastAutoRate(sql)) ?? BUILTIN_RATE;
  const verdict = judgeRate(next, last.rate);
  if (verdict === "invalid" || !validDate(row.observedOn)) throw new Error("fx rate invalid");
  if (verdict === "jump")
    return { rejected: "abnormal jump", seen: next, kept: last.rate, observed: row.observedOn };
  return { rate: next, source: row.source, date: row.observedOn, fetchedAt: now.toISOString() };
}

const TTL_MS = 5 * 60_000;
const READ_TIMEOUT_MS = 1500;
let cached: { value: EurIqdRate; at: number } | null = null;

/** loadRate with a small per-isolate cache; never throws and never holds a page up. */
export async function currentRate(now = Date.now()): Promise<EurIqdRate> {
  if (cached && now - cached.at < TTL_MS) return cached.value;
  const read = (async () => {
    const { getSql } = await import("../db.ts");
    const value = await loadRate(await getSql());
    cached = { value, at: now };
    return value;
  })().catch(() => null);
  const late = new Promise<null>((resolve) => setTimeout(() => resolve(null), READ_TIMEOUT_MS));
  return (await Promise.race([read, late])) ?? cached?.value ?? BUILTIN_RATE;
}
