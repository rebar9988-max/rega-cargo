import assert from "node:assert/strict";
import { test } from "node:test";
import { LANGS } from "../langs.ts";
import { ENTITIES, ENTITY_KEYS, SECTIONS, columnOf, isEntityKey, isSection, statusesOf } from "./config.ts";
import { CRM_KEYS, crmCopy } from "./copy.ts";
import { CRON_HEADER, CRON_MAX_AGE_MS, signCron, verifyCron } from "./cron-auth.ts";
import {
  adHasExpired, adNeedsExpiryNotice, applyDerived, cleanText, crossCheck, cronHealth, dayKey, hourKey, invoiceIsOverdue, isStaleRunning, isoWeekKey,
  lastMonths, monthKey, nextRetryAt, pageOf, parseDateInput, parseEntityInput, parseMoney, retryDelayMs, MAX_JOB_ATTEMPTS,
} from "./rules.ts";

const form = (o: Record<string, string>) => ({ get: (k: string) => o[k] });
const at = (s: string) => new Date(s);

test("registry: six entities, twelve sections, snake_case columns", () => {
  assert.deepEqual([...ENTITY_KEYS].sort(), ["ads", "customers", "deals", "invoices", "tasks", "tickets"]);
  assert.equal(SECTIONS.length, 12);
  assert.ok(isSection("automation") && !isSection("nope") && isEntityKey("deals") && !isEntityKey("users"));
  assert.equal(columnOf("expectedCloseAt"), "expected_close_at");
  for (const key of ENTITY_KEYS) {
    const def = ENTITIES[key];
    assert.match(def.table, /^crm_[a-z]+$/);
    assert.ok(def.fields.some((f) => f.name === def.titleField), key);
    assert.ok(statusesOf(key).length >= 2, key);
  }
});

test("money, dates and text are parsed strictly", () => {
  assert.equal(parseMoney("12,50"), 1250);
  assert.equal(parseMoney(""), 0);
  for (const bad of ["-1", "1.234", "abc", "99999999999"]) assert.equal(parseMoney(bad), null, bad);
  assert.deepEqual(parseDateInput("2026-11-29"), at("2026-11-29T00:00:00Z"));
  assert.deepEqual(parseDateInput("2026-11-29T14:30"), at("2026-11-29T14:30:00Z"));
  assert.equal(parseDateInput(""), null);
  assert.equal(parseDateInput("2026-02-31"), undefined);
  assert.equal(cleanText("  a\u0000b   c "), "ab c");
});

test("form parsing reads only registry fields, validates selects and requires titles", () => {
  const ok = parseEntityInput("customers", form({ name: " Ali ", email: "A@B.CO", status: "active", id: "forged", createdAt: "x" }));
  assert.ok(ok.ok);
  if (ok.ok) {
    assert.equal(ok.data.name, "Ali");
    assert.equal(ok.data.email, "a@b.co");
    assert.ok(!("id" in ok.data) && !("createdAt" in ok.data));
  }
  assert.deepEqual(parseEntityInput("customers", form({ name: "" })), { ok: false, field: "name" });
  assert.deepEqual(parseEntityInput("customers", form({ name: "x", status: "weird" })), { ok: false, field: "status" });
  assert.deepEqual(parseEntityInput("deals", form({ title: "t", valueCents: "1.999" })), { ok: false, field: "valueCents" });
  const deal = parseEntityInput("deals", form({ title: "t", valueCents: "10", currency: "IQD" }));
  assert.ok(deal.ok && deal.data.valueCents === 1000 && deal.data.currency === "IQD");
});

test("derived timestamps follow status changes; ads cannot end before they start", () => {
  const now = at("2026-11-29T10:00:00Z");
  assert.deepEqual(applyDerived("deals", { stage: "won" }, null, now).closedAt, now);
  assert.equal(applyDerived("deals", { stage: "qualified" }, { stage: "won", closedAt: now }, now).closedAt, null);
  assert.deepEqual(applyDerived("invoices", { status: "paid" }, null, now).paidAt, now);
  assert.equal(applyDerived("tasks", { status: "done" }, null, now).completedAt, now);
  const moved = applyDerived("tasks", { status: "open", remindAt: at("2026-12-01T00:00:00Z") }, { remindAt: at("2026-11-30T00:00:00Z") }, now);
  assert.equal(moved.reminderSentAt, null);
  assert.equal(applyDerived("tickets", { status: "closed" }, null, now).resolvedAt, now);
  assert.equal(crossCheck("ads", { startsAt: at("2026-12-02T00:00:00Z"), endsAt: at("2026-12-01T00:00:00Z") }), "endsAt");
  assert.equal(crossCheck("ads", { startsAt: at("2026-12-01T00:00:00Z"), endsAt: at("2026-12-02T00:00:00Z") }), null);
});

test("period keys, retry back-off, expiry windows and scheduler health", () => {
  const now = at("2026-11-29T12:10:00Z");
  assert.equal(dayKey(now), "2026-11-29");
  assert.equal(hourKey(now), "2026-11-29T12");
  assert.equal(monthKey(now), "2026-11");
  assert.equal(isoWeekKey(now), "2026-W48");
  assert.equal(isoWeekKey(at("2026-01-01T00:00:00Z")), "2026-W01");
  assert.equal(isoWeekKey(at("2027-01-01T00:00:00Z")), "2026-W53");
  assert.deepEqual(lastMonths(now, 3).map(monthKey), ["2026-09", "2026-10", "2026-11"]);
  assert.deepEqual([1, 2, 3, 4, 5, 9].map(retryDelayMs).map((ms) => ms / 60_000), [5, 15, 45, 135, 360, 360]);
  assert.equal(nextRetryAt(now, MAX_JOB_ATTEMPTS), null);
  assert.ok(nextRetryAt(now, 1));
  assert.ok(adNeedsExpiryNotice({ status: "active", endsAt: at("2026-12-01T00:00:00Z"), expiryNotifiedAt: null }, now));
  assert.ok(!adNeedsExpiryNotice({ status: "active", endsAt: at("2026-12-01T00:00:00Z"), expiryNotifiedAt: now }, now));
  assert.ok(!adNeedsExpiryNotice({ status: "active", endsAt: at("2026-12-20T00:00:00Z"), expiryNotifiedAt: null }, now));
  assert.ok(adHasExpired({ status: "active", endsAt: at("2026-11-29T12:00:00Z") }, now));
  assert.ok(invoiceIsOverdue({ status: "sent", dueAt: at("2026-11-28T00:00:00Z") }, now));
  assert.ok(!invoiceIsOverdue({ status: "paid", dueAt: at("2026-11-28T00:00:00Z") }, now));
  assert.ok(isStaleRunning(at("2026-11-29T11:00:00Z"), now) && !isStaleRunning(at("2026-11-29T12:05:00Z"), now));
  assert.equal(cronHealth(null, now), "never");
  assert.equal(cronHealth(at("2026-11-29T12:00:00Z"), now), "ok");
  assert.equal(cronHealth(at("2026-11-29T09:00:00Z"), now), "stale");
  assert.equal(pageOf("3"), 3);
  assert.equal(pageOf("0"), 1);
  assert.equal(pageOf("x"), 1);
});

test("cron signature: valid, tampered, stale, missing secret", async () => {
  const secret = "s".repeat(32);
  const now = Date.now();
  const header = await signCron(secret, now);
  assert.ok(await verifyCron(secret, header, now));
  assert.ok(!(await verifyCron("t".repeat(32), header, now)));
  assert.ok(!(await verifyCron(secret, header.replace(/.$/, header.endsWith("0") ? "1" : "0"), now)));
  assert.ok(!(await verifyCron(secret, header, now + CRON_MAX_AGE_MS + 1)));
  assert.ok(!(await verifyCron(undefined, header, now)));
  assert.ok(!(await verifyCron(secret, null, now)));
  assert.ok(!(await verifyCron(secret, "garbage", now)));
});

test("the Worker's scheduled() signature is accepted by the route's verifier", async () => {
  const secret = "k".repeat(40);
  // Loaded by URL so the type checker does not pull the plain-JS Worker wrapper into the app program.
  const { crmCronRequest } = (await import(new URL("../../../scripts/legacy-host.mjs", import.meta.url).href)) as {
    crmCronRequest(env: Record<string, unknown>): Promise<Request | null>;
  };
  const request = await crmCronRequest({ BETTER_AUTH_SECRET: secret });
  assert.ok(request);
  assert.ok(await verifyCron(secret, request.headers.get(CRON_HEADER)));
  assert.ok(!(await verifyCron("other".repeat(8), request.headers.get(CRON_HEADER))));
});

test("copy: Sorani and English for every key, every field, section, entity and job", () => {
  const ckb = crmCopy("ckb"), en = crmCopy("en");
  for (const key of CRM_KEYS) {
    assert.ok(ckb(key).trim() && en(key).trim(), key);
  }
  const need = [...SECTIONS, ...ENTITY_KEYS.flatMap((k) => ENTITIES[k].fields.map((f) => `f.${f.name}`))];
  for (const key of need) assert.ok((CRM_KEYS as string[]).includes(key), `missing copy: ${key}`);
  for (const lang of LANGS) {
    assert.equal(crmCopy(lang.id)("title"), "R&L CRM");
  }
  assert.notEqual(ckb("customers"), en("customers"));
  assert.equal(crmCopy("ar")("customers"), ckb("customers"));
  assert.equal(crmCopy("de")("customers"), en("customers"));
});
