const SCALE = 1_000_000n;
const MAX_ABS = 999_999_999_999_999_999n;

export type FinanceMode =
  | "basic"
  | "percentage"
  | "profit"
  | "discount"
  | "tax"
  | "sellingPrice"
  | "delivery"
  | "debt"
  | "settlement"
  | "exchange";

export type FinanceInputs = { amount: string; secondary: string; third: string };

function parseFixed(raw: string): bigint {
  const value = raw.trim().replace(/\s/g, "").replace(",", ".");
  if (!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(value) || value.length > 32) {
    throw new Error("invalid-number");
  }
  const negative = value.startsWith("-");
  const unsigned = value.replace(/^[+-]/, "");
  const [whole = "0", fraction = ""] = unsigned.split(".");
  let result = BigInt(whole || "0") * SCALE + BigInt((fraction + "000000").slice(0, 6));
  if ((fraction[6] ?? "0") >= "5") result++;
  if (result > MAX_ABS) throw new Error("out-of-range");
  return negative ? -result : result;
}

function checked(value: bigint): bigint {
  if (value > MAX_ABS || value < -MAX_ABS) throw new Error("out-of-range");
  return value;
}

function divideRounded(a: bigint, b: bigint): bigint {
  if (b === 0n) throw new Error("division-by-zero");
  const numerator = a * SCALE;
  const quotient = numerator / b;
  const remainder = numerator % b;
  const adjustment =
    remainder === 0n
      ? 0n
      : (remainder < 0n ? -remainder : remainder) * 2n >= (b < 0n ? -b : b)
        ? numerator < 0n !== b < 0n
          ? -1n
          : 1n
        : 0n;
  return checked(quotient + adjustment);
}

type Token = { kind: "number"; value: bigint } | { kind: "operator"; value: string };

function tokenize(source: string): Token[] {
  const normalized = source.replace(/,/g, ".").replace(/\s/g, "");
  if (!normalized || normalized.length > 180) throw new Error("invalid-expression");
  const tokens: Token[] = [];
  let i = 0;
  while (i < normalized.length) {
    const rest = normalized.slice(i);
    const number = rest.match(/^(?:\d+(?:\.\d*)?|\.\d+)/);
    if (number) {
      tokens.push({ kind: "number", value: parseFixed(number[0]) });
      i += number[0].length;
      continue;
    }
    const char = normalized[i];
    if (char && "+-*/()".includes(char)) {
      tokens.push({ kind: "operator", value: char });
      i++;
      continue;
    }
    throw new Error("invalid-expression");
  }
  return tokens;
}

/** Safe decimal expression evaluator. It never uses eval and rounds division at six decimals. */
export function calculateExpression(source: string): bigint {
  const tokens = tokenize(source);
  let cursor = 0;

  function expression(): bigint {
    let value = term();
    let token = tokens[cursor];
    while (token?.kind === "operator" && (token.value === "+" || token.value === "-")) {
      const operator = token.value;
      cursor++;
      const right = term();
      value = checked(operator === "+" ? value + right : value - right);
      token = tokens[cursor];
    }
    return value;
  }

  function term(): bigint {
    let value = unary();
    let token = tokens[cursor];
    while (token?.kind === "operator" && (token.value === "*" || token.value === "/")) {
      const operator = token.value;
      cursor++;
      const right = unary();
      value = operator === "*" ? checked((value * right) / SCALE) : divideRounded(value, right);
      token = tokens[cursor];
    }
    return value;
  }

  function unary(): bigint {
    const token = tokens[cursor];
    if (token?.kind === "operator" && (token.value === "+" || token.value === "-")) {
      cursor++;
      const value = unary();
      return token.value === "-" ? -value : value;
    }
    if (token?.kind === "operator" && token.value === "(") {
      cursor++;
      const value = expression();
      if (
        tokens[cursor]?.kind !== "operator" ||
        (tokens[cursor] as Extract<Token, { kind: "operator" }>).value !== ")"
      ) {
        throw new Error("invalid-expression");
      }
      cursor++;
      return value;
    }
    if (token?.kind !== "number") throw new Error("invalid-expression");
    cursor++;
    return token.value;
  }

  const result = expression();
  if (cursor !== tokens.length) throw new Error("invalid-expression");
  return checked(result);
}

const percentOf = (amount: bigint, rate: bigint) => checked((amount * rate) / (100n * SCALE));

export function calculateFinance(
  mode: FinanceMode,
  inputs: FinanceInputs,
  expression = "",
): bigint {
  if (mode === "basic") return calculateExpression(expression);
  const amount = parseFixed(inputs.amount);
  const secondary = parseFixed(inputs.secondary);
  const third = parseFixed(inputs.third);
  switch (mode) {
    case "percentage":
      return percentOf(amount, secondary);
    case "profit":
      return checked(amount - secondary);
    case "discount":
      return checked(amount - percentOf(amount, secondary));
    case "tax":
      return checked(amount + percentOf(amount, secondary));
    case "sellingPrice":
      return checked(amount + percentOf(amount, secondary));
    case "delivery":
      return checked(amount + (secondary * third) / SCALE);
    case "debt":
      return checked(amount - secondary);
    case "settlement":
      return checked(amount + secondary - third);
    case "exchange":
      if (secondary <= 0n) throw new Error("invalid-rate");
      return checked((amount * secondary) / SCALE);
    default:
      throw new Error("invalid-mode");
  }
}

export function formatFixed(value: bigint, maximumFractionDigits = 6): string {
  const negative = value < 0n;
  const absolute = negative ? -value : value;
  const whole = absolute / SCALE;
  const fraction = (absolute % SCALE)
    .toString()
    .padStart(6, "0")
    .slice(0, maximumFractionDigits)
    .replace(/0+$/, "");
  return `${negative ? "-" : ""}${whole}${fraction ? `.${fraction}` : ""}`;
}

export function formatRounded(value: bigint, fractionDigits: number): string {
  if (!Number.isInteger(fractionDigits) || fractionDigits < 0 || fractionDigits > 6)
    throw new Error("invalid-precision");
  const unit = 10n ** BigInt(6 - fractionDigits);
  const absolute = value < 0n ? -value : value;
  const rounded = ((absolute + unit / 2n) / unit) * unit;
  return formatFixed(value < 0n ? -rounded : rounded, fractionDigits);
}
