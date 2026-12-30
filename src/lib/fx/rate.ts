/**
 * EUR -> IQD rate: pure rules (no database, no network). The rate comes from, in this order:
 *   1. the owner's manual rate (bfm_settings `fx.EUR`, edited in /dr price control),
 *   2. the last valid automatic rate (scheduled job `fx.update`, source Frankfurter),
 *   3. the built-in rate in corridor.ts.
 * The date shown to customers is always the real date of the rate that is used.
 */
import { IQD_PER_EUR, IQD_RATE_UPDATED } from "../corridor.ts";

export type RateSource = "owner" | "frankfurter" | "builtin";
export type EurIqdRate = {
  rate: number;
  source: RateSource;
  /** Date of the rate itself, YYYY-MM-DD (UTC). */
  date: string;
};

/** Anything outside this range is a broken value, not a market move. */
export const RATE_MIN = 800;
export const RATE_MAX = 4000;
/** Largest accepted difference to the last valid rate. Bigger moves need the owner. */
export const MAX_JUMP = 0.1;
export const STALE_MS = 24 * 3_600_000;

export const BUILTIN_RATE: EurIqdRate = {
  rate: IQD_PER_EUR,
  source: "builtin",
  date: IQD_RATE_UPDATED,
};

export function validRate(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && value >= RATE_MIN && value <= RATE_MAX;
}

export function validDate(value: unknown): value is string {
  return (
    typeof value === "string" &&
    /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    !Number.isNaN(Date.parse(`${value}T00:00:00Z`))
  );
}

/** Whether a newly fetched rate may replace the last valid one. */
export function judgeRate(next: unknown, last: number): "ok" | "invalid" | "jump" {
  if (!validRate(next)) return "invalid";
  return Math.abs(next - last) / last > MAX_JUMP ? "jump" : "ok";
}

/** True when the rate's own date began more than 24 hours ago (or cannot be read). */
export function isStale(rate: Pick<EurIqdRate, "date">, now: number): boolean {
  const start = Date.parse(`${rate.date}T00:00:00Z`);
  return !Number.isFinite(start) || now - start > STALE_MS;
}

/** The stored result of an automatic run, or null when it holds no usable rate. */
export function parseStoredRate(raw: unknown): EurIqdRate | null {
  let value: unknown = raw;
  if (typeof raw === "string") {
    try {
      value = JSON.parse(raw);
    } catch {
      return null;
    }
  }
  if (!value || typeof value !== "object") return null;
  const { rate, date } = value as Record<string, unknown>;
  return validRate(rate) && validDate(date) ? { rate, source: "frankfurter", date } : null;
}

/** Owner rate as stored in bfm_settings: IQD per euro times 1,000,000. */
export function parseOwnerRate(micro: unknown, updatedAt: unknown): EurIqdRate | null {
  const rate = Number(micro) / 1_000_000;
  const at = new Date(updatedAt as string | Date);
  if (micro === null || !validRate(rate) || Number.isNaN(at.getTime())) return null;
  return { rate, source: "owner", date: at.toISOString().slice(0, 10) };
}
