import { checkProduct, isProhibitedQuery } from "./compliance/check.ts";

/**
 * Price Finder provider contract.
 *
 * A provider (Kelkoo, Awin, ADCELL, idealo Partner, eBay, a merchant feed, or a
 * manually verified merchant offer) may only enter public results through
 * validateProviderOffer. No account, feed or partnership is assumed: until the
 * owner completes a provider approval, the Price Finder shows the existing
 * catalogue plus official store/idealo search links and Bring For Me, and says
 * so. Prices are never invented; an offer without a verified price, merchant
 * and https product link is rejected, not displayed.
 */
export const PRICE_CURRENCIES = ["EUR", "IQD", "USD", "GBP"] as const;
export type PriceCurrency = (typeof PRICE_CURRENCIES)[number];

export type ProviderOffer = {
  provider: string;
  merchant: string;
  title: string;
  brand?: string;
  variant?: string;
  price: number;
  shipping?: number | null;
  currency: PriceCurrency;
  url: string;
  image?: string | null;
  stock?: "in" | "low" | "out";
  checkedAt: string;
};

export type ValidatedOffer = ProviderOffer & {
  total: number;
  shippingKnown: boolean;
  stale: boolean;
};

const STALE_MS = 7 * 24 * 60 * 60 * 1000;

function clean(value: unknown, max: number): string {
  return typeof value === "string" ? value.trim().replace(/\s+/g, " ").slice(0, max) : "";
}

/** Returns the offer ready for display, or null when it must never be shown. */
export function validateProviderOffer(
  input: Partial<ProviderOffer>,
  now = Date.now(),
): ValidatedOffer | null {
  const provider = clean(input.provider, 40);
  const merchant = clean(input.merchant, 80);
  const title = clean(input.title, 160);
  const brand = clean(input.brand, 60);
  const variant = clean(input.variant, 80);
  const price = Number(input.price);
  const shippingKnown = input.shipping != null && Number.isFinite(Number(input.shipping));
  const shipping = shippingKnown ? Number(input.shipping) : null;
  const currency = input.currency as PriceCurrency;
  const checkedAt = clean(input.checkedAt, 40);
  if (!provider || !merchant || !title) return null;
  if (!PRICE_CURRENCIES.includes(currency)) return null;
  if (!Number.isFinite(price) || price <= 0 || price > 1_000_000) return null;
  if (shipping != null && (shipping < 0 || shipping > 100_000)) return null;
  let url: URL;
  try {
    url = new URL(clean(input.url, 600));
  } catch {
    return null;
  }
  if (url.protocol !== "https:" || !url.hostname.includes(".")) return null;
  const checked = Date.parse(checkedAt);
  if (!Number.isFinite(checked) || checked > now + 60_000) return null;
  // Prohibited products never enter public results, whatever the provider sent.
  const verdict = checkProduct({
    title,
    brand,
    category: "",
    description: variant,
    attributes: merchant,
  });
  if (verdict.decision === "block") return null;
  if (isProhibitedQuery(`${title} ${brand} ${variant}`)) return null;
  const stock = input.stock === "low" || input.stock === "out" ? input.stock : "in";
  return {
    provider,
    merchant,
    title,
    brand: brand || undefined,
    variant: variant || undefined,
    price,
    shipping,
    currency,
    url: url.href,
    image: typeof input.image === "string" && input.image.startsWith("https://") ? input.image : null,
    stock,
    checkedAt: new Date(checked).toISOString(),
    total: price + (shipping ?? 0),
    shippingKnown,
    stale: now - checked > STALE_MS,
  };
}

/** Cheapest first within each currency; currencies are never mixed or converted. */
export function rankProviderOffers(offers: ValidatedOffer[]): ValidatedOffer[] {
  return [...offers].sort(
    (a, b) =>
      a.currency.localeCompare(b.currency) ||
      Number(a.stock === "out") - Number(b.stock === "out") ||
      a.total - b.total ||
      a.price - b.price,
  );
}

export function formatPrice(amount: number, currency: string): string {
  const symbol = currency === "EUR" ? "€" : currency === "USD" ? "$" : currency === "GBP" ? "£" : "";
  const value =
    currency === "IQD"
      ? `${Math.round(amount).toLocaleString("en-US")} IQD`
      : amount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return symbol ? `${value} ${symbol}` : value;
}

/** Provider status shown honestly until the owner completes an approval. */
export const PRICE_PROVIDERS = [
  { id: "kelkoo", name: "Kelkoo", status: "approval-required" },
  { id: "awin", name: "Awin", status: "approval-required" },
  { id: "adcell", name: "ADCELL", status: "approval-required" },
  { id: "idealo", name: "idealo", status: "search-link-only" },
  { id: "ebay", name: "eBay", status: "approval-required" },
] as const;
