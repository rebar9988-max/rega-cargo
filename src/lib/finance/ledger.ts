export const MICROS = 1_000_000n;
export const RATE_NANOS = 1_000_000_000n;
export const SUPPORTED_CURRENCIES = ["EUR", "USD", "IQD"] as const;
export type KnownCurrency = (typeof SUPPORTED_CURRENCIES)[number];

export type ReferenceRate = {
  base: string;
  quote: string;
  rate: string;
  observedOn: string;
  source: "Frankfurter";
  sourceUrl: string;
  fetchedAt: string;
};

export function currencyPrecision(currency: string): number {
  if (!/^[A-Z]{3}$/.test(currency)) throw new Error("invalid-currency");
  if (currency === "IQD") return 3;
  try {
    return new Intl.NumberFormat("en", { style: "currency", currency }).resolvedOptions().maximumFractionDigits ?? 2;
  } catch {
    throw new Error("invalid-currency");
  }
}

/** Parse decimal text to six-place fixed point. No binary floating-point is used. */
export function parseMoney(raw: string, currency: string): bigint {
  const precision = currencyPrecision(currency);
  const value = raw.trim().replace(/\s/g, "").replace(/,/g, ".");
  if (!/^(?:\d+(?:\.\d*)?|\.\d+)$/.test(value) || value.length > 32) throw new Error("invalid-amount");
  const [whole = "0", fraction = ""] = value.split(".");
  if (fraction.length > precision || fraction.length > 6) throw new Error("invalid-precision");
  const result = BigInt(whole || "0") * MICROS + BigInt((fraction + "000000").slice(0, 6));
  if (result <= 0n || result > 9_999_999_999_999_999_999n) throw new Error("invalid-amount");
  return result;
}

export function parseFee(raw: string, currency: string): bigint {
  if (!raw.trim()) return 0n;
  const precision = currencyPrecision(currency);
  const value = raw.trim().replace(/\s/g, "").replace(/,/g, ".");
  if (!/^(?:\d+(?:\.\d*)?|\.\d+)$/.test(value) || value.length > 32) throw new Error("invalid-amount");
  const [whole = "0", fraction = ""] = value.split(".");
  if (fraction.length > precision || fraction.length > 6) throw new Error("invalid-precision");
  const result = BigInt(whole || "0") * MICROS + BigInt((fraction + "000000").slice(0, 6));
  if (result < 0n || result > 9_999_999_999_999_999_999n) throw new Error("invalid-amount");
  return result;
}

export function formatMicros(value: bigint, precision = 6): string {
  if (!Number.isInteger(precision) || precision < 0 || precision > 6) throw new Error("invalid-precision");
  const negative = value < 0n;
  const abs = negative ? -value : value;
  const unit = 10n ** BigInt(6 - precision);
  const rounded = ((abs + unit / 2n) / unit) * unit;
  const whole = rounded / MICROS;
  const fraction = (rounded % MICROS).toString().padStart(6, "0").slice(0, precision).replace(/0+$/, "");
  return `${negative ? "-" : ""}${whole}${fraction ? `.${fraction}` : ""}`;
}

export function rateToNanos(raw: string): bigint {
  const value = raw.trim();
  if (!/^(?:\d+(?:\.\d*)?|\.\d+)$/.test(value) || value.length > 40) throw new Error("invalid-rate");
  const [whole = "0", fraction = ""] = value.split(".");
  if (fraction.length > 9) throw new Error("invalid-rate");
  const rate = BigInt(whole || "0") * RATE_NANOS + BigInt((fraction + "000000000").slice(0, 9));
  if (rate <= 0n || rate > 999_999_999_999_999n) throw new Error("invalid-rate");
  return rate;
}

export function exchangeAmount(amountMicros: bigint, feeMicros: bigint, rateNanos: bigint, quoteCurrency: string): bigint {
  if (feeMicros < 0n || feeMicros >= amountMicros || rateNanos <= 0n) throw new Error("invalid-exchange");
  const gross = ((amountMicros - feeMicros) * rateNanos + RATE_NANOS / 2n) / RATE_NANOS;
  const precision = currencyPrecision(quoteCurrency);
  const unit = 10n ** BigInt(6 - precision);
  return ((gross + unit / 2n) / unit) * unit;
}

export function validateReferenceRates(base: string, quotes: string[], payload: unknown, fetchedAt = new Date().toISOString()): ReferenceRate[] {
  if (!/^[A-Z]{3}$/.test(base) || quotes.some((q) => !/^[A-Z]{3}$/.test(q))) throw new Error("invalid-currency");
  if (!Array.isArray(payload)) throw new Error("rates-unavailable");
  const rows = payload as Array<Record<string, unknown>>;
  return quotes.map((quote) => {
    const row = rows.find((item) => item.base === base && item.quote === quote);
    if (!row || typeof row.rate !== "number" || !Number.isFinite(row.rate) || row.rate <= 0 || typeof row.date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(row.date)) {
      throw new Error("rate-unavailable");
    }
    const rate = row.rate.toString();
    rateToNanos(rate);
    return {
      base,
      quote,
      rate,
      observedOn: row.date,
      source: "Frankfurter",
      sourceUrl: `https://api.frankfurter.dev/v2/rates?base=${base}&quotes=${quote}`,
      fetchedAt,
    };
  });
}

export async function fetchReferenceRates(base: string, quotes: string[], fetcher: typeof fetch = fetch): Promise<ReferenceRate[]> {
  const normalizedBase = base.toUpperCase();
  const normalizedQuotes = [...new Set(quotes.map((q) => q.toUpperCase()).filter((q) => q !== normalizedBase))];
  if (!normalizedQuotes.length || !/^[A-Z]{3}$/.test(normalizedBase) || normalizedQuotes.some((q) => !/^[A-Z]{3}$/.test(q))) {
    throw new Error("invalid-currency");
  }
  const url = new URL("https://api.frankfurter.dev/v2/rates");
  url.searchParams.set("base", normalizedBase);
  url.searchParams.set("quotes", normalizedQuotes.join(","));
  const response = await fetcher(url, { headers: { accept: "application/json" }, signal: AbortSignal.timeout(8_000) });
  if (!response.ok) throw new Error("rates-unavailable");
  const rows: unknown = await response.json();
  return validateReferenceRates(normalizedBase, normalizedQuotes, rows);
}

export type JournalEntry = { accountId: string; currency: string; debit: string; credit: string };
export type JournalDraft = {
  id: string;
  idempotencyKey: string;
  kind: "income" | "expense" | "transfer" | "exchange" | "credit_sale" | "purchase_credit" | "debt_collection" | "debt_payment";
  description: string;
  occurredAt: string;
  entries: JournalEntry[];
  metadata: Record<string, string | number | boolean | null>;
};

