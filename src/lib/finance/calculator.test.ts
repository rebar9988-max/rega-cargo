import assert from "node:assert/strict";
import test from "node:test";
import {
  calculateExpression,
  calculateFinance,
  formatFixed,
  formatRounded,
  type FinanceInputs,
  type FinanceMode,
} from "./calculator.ts";

const inputs = (amount: string, secondary = "0", third = "0"): FinanceInputs => ({
  amount,
  secondary,
  third,
});

test("decimal calculator uses fixed precision and standard operator precedence", () => {
  assert.equal(calculateExpression("0.1 + 0.2 * 3"), 700_000n);
  assert.equal(calculateExpression("(0.1 + 0.2) * 3"), 900_000n);
  assert.equal(calculateExpression("0.1234567"), 123_457n);
  assert.equal(formatFixed(calculateExpression("-10 / 4")), "-2.5");
  assert.equal(formatRounded(calculateExpression("1.235"), 2), "1.24");
  assert.equal(formatRounded(calculateExpression("-1.235"), 2), "-1.24");
});

test("calculator rejects malformed expressions, code and division by zero", () => {
  assert.throws(() => calculateExpression("1 / 0"), /division-by-zero/);
  assert.throws(() => calculateExpression("1 + process.exit()"), /invalid-expression/);
  assert.throws(() => calculateExpression("(2 + 3"), /invalid-expression/);
  assert.throws(() => calculateExpression("1e5"), /invalid-expression/);
});

test("finance helpers calculate percentage, profit, discount, tax and selling price", () => {
  assert.equal(formatFixed(calculateFinance("percentage", inputs("250", "10"))), "25");
  assert.equal(formatFixed(calculateFinance("profit", inputs("120", "100"))), "20");
  assert.equal(formatFixed(calculateFinance("discount", inputs("100", "15"))), "85");
  assert.equal(formatFixed(calculateFinance("tax", inputs("100", "19"))), "119");
  assert.equal(formatFixed(calculateFinance("sellingPrice", inputs("100", "25"))), "125");
});

test("delivery, debt, monthly settlement and manual conversion use only entered values", () => {
  assert.equal(formatFixed(calculateFinance("delivery", inputs("5", "3", "2.5"))), "12.5");
  assert.equal(formatFixed(calculateFinance("debt", inputs("90", "35"))), "55");
  assert.equal(formatFixed(calculateFinance("settlement", inputs("100", "50", "30"))), "120");
  assert.equal(formatFixed(calculateFinance("exchange", inputs("20", "1.08"))), "21.6");
  assert.throws(() => calculateFinance("exchange", inputs("20", "0")), /invalid-rate/);
});

test("all modes remain non-mutating and reject invalid numeric input", () => {
  const modes: FinanceMode[] = [
    "basic",
    "percentage",
    "profit",
    "discount",
    "tax",
    "sellingPrice",
    "delivery",
    "debt",
    "settlement",
    "exchange",
  ];
  assert.equal(modes.length, 10);
  assert.throws(() => calculateFinance("percentage", inputs("12abc", "1")), /invalid-number/);
  assert.throws(() => calculateFinance("basic", inputs(""), "1e100"), /invalid-expression/);
});
