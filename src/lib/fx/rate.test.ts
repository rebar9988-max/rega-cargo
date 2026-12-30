import assert from "node:assert/strict";
import { test } from "node:test";
import { LANGS } from "../langs.ts";
import { RATE_COPY } from "./copy.ts";
import { formatIqdFromEur, iqdFromCents } from "../corridor.ts";
import { BUILTIN_RATE, isStale, judgeRate, parseOwnerRate, parseStoredRate } from "./rate.ts";

test("rate values: broken values and abnormal jumps are refused", () => {
  assert.equal(judgeRate(1614.88, 1520), "ok");
  for (const bad of [0, -1, NaN, Infinity, "1600", null, 16, 160000]) assert.equal(judgeRate(bad, 1520), "invalid");
  assert.equal(judgeRate(1673, 1520), "jump");
  assert.equal(judgeRate(1367, 1520), "jump");
  assert.equal(judgeRate(1671, 1520), "ok");
});

test("stale after 24 hours, counted from the rate's own date", () => {
  const rate = { date: "2026-12-30" };
  assert.equal(isStale(rate, Date.parse("2026-12-30T23:59:00Z")), false);
  assert.equal(isStale(rate, Date.parse("2026-12-31T00:00:01Z")), true);
  assert.equal(isStale(BUILTIN_RATE, Date.parse("2026-12-30T12:00:00Z")), true);
  assert.equal(isStale({ date: "?" }, 0), true);
});

test("stored values: only a complete valid rate is used", () => {
  assert.deepEqual(parseStoredRate('{"rate":1614.88,"date":"2026-12-30"}'), { rate: 1614.88, source: "frankfurter", date: "2026-12-30" });
  for (const bad of ["", "x", "{}", '{"rate":"1600","date":"2026-12-30"}', '{"rate":1600}', '{"seen":9}', null]) assert.equal(parseStoredRate(bad), null);
  assert.equal(parseOwnerRate(null, "2026-12-30"), null);
  assert.equal(parseOwnerRate(5, "2026-12-30"), null);
  assert.equal(parseOwnerRate("1540500000", "2026-12-30T10:00:00Z")?.rate, 1540.5);
});

test("dinar amounts use the given rate, converted once from the final cents", () => {
  assert.equal(iqdFromCents(3744, 1614.88), 60461);
  assert.equal(formatIqdFromEur(1, 1614.88), "1,615 IQD");
});

test("the rate line shows the real date and source and never says today, in every language", () => {
  const today = /today|heute|ئەمڕۆ|\bîro\b|اليوم|امروز|bugün/i;
  for (const { id } of LANGS) {
    const copy = RATE_COPY[id];
    for (const part of ["{rate}", "{date}", "{source}"]) assert.ok(copy.line.includes(part), `${id} ${part}`);
    assert.doesNotMatch(copy.line + copy.stale, today, id);
  }
});
