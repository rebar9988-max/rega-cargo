/**
 * R&L CRM — pure rules (no database, no framework): input parsing, money, periods, retry back-off, due dates.
 * Everything here is unit-tested in src/lib/crm/crm.test.ts.
 */
import { ENTITIES } from "./config.ts";
import type { EntityKey, FieldDef } from "./config.ts";

export const MAX_MONEY_CENTS = 2_000_000_000;
export const PAGE_SIZE = 25;
/** An advertisement that ends within this many days is announced once, before it expires. */
export const AD_EXPIRY_NOTICE_DAYS = 3;
export const MAX_JOB_ATTEMPTS = 5;
/** A job that says "running" for longer than this crashed: it may be taken over. */
export const STALE_RUNNING_MS = 10 * 60_000;

/** Control characters except tab, line feed and carriage return (checked by code, not by regular expression). */
function stripControl(value: string): string {
  let out = "";
  for (const ch of value) {
    const code = ch.codePointAt(0) ?? 0;
    if ((code < 32 && code !== 9 && code !== 10 && code !== 13) || code === 127) continue;
    out += ch;
  }
  return out;
}

/** Trims, strips control characters and collapses runs of spaces; text areas keep their line breaks. */
export function cleanText(value: unknown, multiline = false): string {
  const raw = typeof value === "string" ? stripControl(value) : "";
  const text = multiline ? raw.replace(/\r\n?/g, "\n").replace(/\n{3,}/g, "\n\n") : raw.replace(/\s+/g, " ");
  return text.trim();
}

/** "12,50" or "12.5" -> 1250; "" -> 0; anything else (negative, 3 decimals, text, too large) -> null. Zero is allowed. */
export function parseMoney(value: string): number | null {
  const s = value.trim().replace(",", ".");
  if (s === "") return 0;
  if (!/^\d{1,9}(\.\d{1,2})?$/.test(s)) return null;
  const cents = Math.round(Number(s) * 100);
  return cents <= MAX_MONEY_CENTS ? cents : null;
}

export function formatMoney(cents: number, currency: string, locale = "en"): string {
  try {
    return new Intl.NumberFormat(locale, { style: "currency", currency }).format(cents / 100);
  } catch {
    return `${(cents / 100).toFixed(2)} ${currency}`;
  }
}

/** `2026-11-29` or `2026-11-29T14:30` (datetime-local, read as UTC) -> Date; "" -> null; invalid -> undefined. */
export function parseDateInput(value: string): Date | null | undefined {
  const s = value.trim();
  if (s === "") return null;
  const m = /^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2}))?$/.exec(s);
  if (!m) return undefined;
  const [y, mo, d, h = "0", mi = "0"] = m.slice(1);
  const date = new Date(Date.UTC(Number(y), Number(mo) - 1, Number(d), Number(h), Number(mi)));
  const same = date.getUTCFullYear() === Number(y) && date.getUTCMonth() === Number(mo) - 1 && date.getUTCDate() === Number(d);
  return same ? date : undefined;
}

export type ParseResult = { ok: true; data: Record<string, string | number | Date | null> } | { ok: false; field: string };

function parseField(def: FieldDef, raw: unknown): string | number | Date | null | undefined {
  const text = cleanText(raw, def.type === "textarea");
  switch (def.type) {
    case "select":
      return text === "" ? null : def.options?.includes(text) ? text : undefined;
    case "money":
      return parseMoney(text) ?? undefined;
    case "date":
    case "datetime":
      return parseDateInput(text);
    case "email":
      if (text === "") return null;
      return text.length <= (def.max ?? 200) && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text) ? text.toLowerCase() : undefined;
    default:
      if (text === "") return null;
      return text.length <= (def.max ?? 200) ? text : undefined;
  }
}

/**
 * Validates one submitted form against the entity registry. Only fields the entity defines are read, so a forged
 * extra field (an id, a timestamp, another table's column) can never reach the database.
 */
export function parseEntityInput(entity: EntityKey, input: { get(name: string): unknown }): ParseResult {
  const data: Record<string, string | number | Date | null> = {};
  for (const def of ENTITIES[entity].fields) {
    const value = parseField(def, input.get(def.name));
    if (value === undefined) return { ok: false, field: def.name };
    if (value === null && def.required) return { ok: false, field: def.name };
    // A select left empty keeps the database default (the first option) on create.
    if (value === null && def.type === "select") continue;
    // Money fields are stored in `<name>` (valueCents, amountCents, budgetCents): same name in the registry.
    data[def.name] = value;
  }
  return { ok: true, data };
}

/** Coerces a page number from the query string: 1..1000, default 1. */
export function pageOf(value: string | undefined): number {
  const n = Number(value);
  return Number.isInteger(n) && n >= 1 && n <= 1000 ? n : 1;
}

// ---------------------------------------------------------------------------------------------------- periods

const pad = (n: number) => String(n).padStart(2, "0");
export const dayKey = (d: Date) => `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
export const hourKey = (d: Date) => `${dayKey(d)}T${pad(d.getUTCHours())}`;
export const monthKey = (d: Date) => `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}`;

/** ISO-8601 week key ("2026-W48"): the week belongs to the year of its Thursday. */
export function isoWeekKey(d: Date): string {
  const t = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
  t.setUTCDate(t.getUTCDate() + 4 - (t.getUTCDay() || 7));
  const yearStart = Date.UTC(t.getUTCFullYear(), 0, 1);
  const week = Math.ceil(((t.getTime() - yearStart) / 86_400_000 + 1) / 7);
  return `${t.getUTCFullYear()}-W${pad(week)}`;
}

export const startOfUtcDay = (d: Date) => new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
export const startOfUtcMonth = (d: Date) => new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1));

/** The last `count` month starts, oldest first, ending with the month of `now`. */
export function lastMonths(now: Date, count: number): Date[] {
  const first = startOfUtcMonth(now);
  return Array.from({ length: count }, (_, i) => new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() - (count - 1 - i), 1)));
}

// ----------------------------------------------------------------------------------------------- automation

/** Back-off after a failed attempt: 5 min, 15 min, 45 min, 2 h 15 min, capped at 6 h. */
export function retryDelayMs(attempt: number): number {
  return Math.min(5 * 60_000 * 3 ** Math.max(0, attempt - 1), 6 * 3_600_000);
}

export function nextRetryAt(now: Date, attempt: number): Date | null {
  return attempt >= MAX_JOB_ATTEMPTS ? null : new Date(now.getTime() + retryDelayMs(attempt));
}

/** True when an advertisement is still active and ends inside the notice window, and has not been announced yet. */
export function adNeedsExpiryNotice(ad: { status: string; endsAt: Date | null; expiryNotifiedAt: Date | null }, now: Date): boolean {
  if (ad.status !== "active" || !ad.endsAt || ad.expiryNotifiedAt) return false;
  const left = ad.endsAt.getTime() - now.getTime();
  return left > 0 && left <= AD_EXPIRY_NOTICE_DAYS * 86_400_000;
}

export function adHasExpired(ad: { status: string; endsAt: Date | null }, now: Date): boolean {
  return ad.status === "active" && ad.endsAt !== null && ad.endsAt.getTime() <= now.getTime();
}

export function invoiceIsOverdue(inv: { status: string; dueAt: Date | null }, now: Date): boolean {
  return inv.status === "sent" && inv.dueAt !== null && inv.dueAt.getTime() < now.getTime();
}

/** A running job older than STALE_RUNNING_MS is treated as crashed. */
export function isStaleRunning(startedAt: Date, now: Date): boolean {
  return now.getTime() - startedAt.getTime() > STALE_RUNNING_MS;
}

/** Whether the scheduler looks alive: the last successful run is at most `maxAgeMs` old. */
export function cronHealth(lastOkAt: Date | null, now: Date, maxAgeMs = 45 * 60_000): "ok" | "stale" | "never" {
  if (!lastOkAt) return "never";
  return now.getTime() - lastOkAt.getTime() <= maxAgeMs ? "ok" : "stale";
}

// ------------------------------------------------------------------------------------------- derived fields

/** Timestamps and cross-field rules that follow from a status change. Pure: `existing` is the stored record, if any. */
export function applyDerived(
  entity: EntityKey,
  data: Record<string, string | number | Date | null>,
  existing: Record<string, unknown> | null,
  now: Date,
): Record<string, string | number | Date | null> {
  const out = { ...data };
  const was = (k: string) => (existing ? existing[k] : undefined);
  if (entity === "deals" && typeof out.stage === "string") {
    const closing = out.stage === "won" || out.stage === "lost";
    out.closedAt = closing ? (was("closedAt") instanceof Date && was("stage") === out.stage ? (was("closedAt") as Date) : now) : null;
  }
  if (entity === "invoices" && out.status === "paid" && !out.paidAt && !(was("paidAt") instanceof Date)) out.paidAt = now;
  if (entity === "tasks") {
    if (typeof out.status === "string") out.completedAt = out.status === "done" ? (was("completedAt") instanceof Date ? (was("completedAt") as Date) : now) : null;
    // A changed reminder time is announced again, whether or not the status was part of the edit.
    if (existing && out.remindAt instanceof Date && !(was("remindAt") instanceof Date && (was("remindAt") as Date).getTime() === out.remindAt.getTime())) out.reminderSentAt = null;
  }
  if (entity === "tickets" && typeof out.status === "string") {
    const done = out.status === "resolved" || out.status === "closed";
    out.resolvedAt = done ? (was("resolvedAt") instanceof Date ? (was("resolvedAt") as Date) : now) : null;
  }
  return out;
}

/** Cross-field validation after parsing. Returns the offending field name or null. */
export function crossCheck(entity: EntityKey, data: Record<string, string | number | Date | null>): string | null {
  if (entity === "ads" && data.startsAt instanceof Date && data.endsAt instanceof Date && data.endsAt.getTime() < data.startsAt.getTime()) return "endsAt";
  return null;
}
