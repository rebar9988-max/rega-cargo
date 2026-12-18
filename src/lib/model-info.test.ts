import { test } from "node:test";
import assert from "node:assert/strict";
import { clampMeasurement, recommendSize } from "./model-info.ts";

test("a customer with a size's nominal measurements gets that size", () => {
  assert.equal(recommendSize({ bustCm: 80, waistCm: 62, hipCm: 88 }), "XS");
  assert.equal(recommendSize({ bustCm: 84, waistCm: 66, hipCm: 92 }), "S");
  assert.equal(recommendSize({ bustCm: 88, waistCm: 68, hipCm: 96 }), "M");
  assert.equal(recommendSize({ bustCm: 94, waistCm: 76, hipCm: 102 }), "L");
  assert.equal(recommendSize({ bustCm: 110, waistCm: 90, hipCm: 118 }), "XL");
});

test("the largest of bust, waist and hip decides the size", () => {
  assert.equal(recommendSize({ bustCm: 80, waistCm: 62, hipCm: 97 }), "L");
  assert.equal(recommendSize({ bustCm: 78, waistCm: 60, hipCm: 86 }), "XS");
});

test("measurements are clamped to their allowed range", () => {
  assert.equal(clampMeasurement("heightCm", 10), 120);
  assert.equal(clampMeasurement("heightCm", 999), 220);
  assert.equal(clampMeasurement("heightCm", 165.04), 165);
});
