import assert from "node:assert/strict";
import test from "node:test";
import { exchangeAmount, formatMicros, parseFee, parseMoney, rateToNanos, validateReferenceRates } from "./ledger.ts";

test("currency-aware amounts use fixed precision and reject excess minor units", () => {
  assert.equal(parseMoney("12.34", "EUR"), 12_340_000n);
  assert.equal(parseMoney("12.345", "IQD"), 12_345_000n);
  assert.throws(() => parseMoney("12.345", "EUR"), /invalid-precision/);
  assert.throws(() => parseMoney("-1", "USD"), /invalid-amount/);
});

test("fees and conversions round to the target currency's minor unit", () => {
  assert.equal(parseFee("0.10", "EUR"), 100_000n);
  assert.equal(exchangeAmount(10_000_000n, 0n, rateToNanos("1.23456789"), "EUR"), 12_350_000n);
  assert.equal(formatMicros(-1_234_567n, 2), "-1.23");
});

test("reference rates require a real dated response and preserve source timestamp", () => {
  const rates = validateReferenceRates("EUR", ["IQD"], [{ base: "EUR", quote: "IQD", rate: 1_420.25, date: "2026-11-30" }], "2026-12-01T10:00:00.000Z");
  assert.equal(rates[0].observedOn, "2026-11-30");
  assert.equal(rates[0].fetchedAt, "2026-12-01T10:00:00.000Z");
  assert.equal(rates[0].source, "Frankfurter");
  assert.throws(() => validateReferenceRates("EUR", ["IQD"], []), /rate-unavailable/);
});
