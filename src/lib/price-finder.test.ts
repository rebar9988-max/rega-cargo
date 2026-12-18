import assert from "node:assert/strict";
import test from "node:test";
import { formatPrice, rankProviderOffers, validateProviderOffer } from "./price-finder.ts";

const base = {
  provider: "kelkoo",
  merchant: "MediaMarkt",
  title: "Sony WH-1000XM5 headphones",
  brand: "Sony",
  price: 299,
  shipping: 4.99,
  currency: "EUR" as const,
  url: "https://www.mediamarkt.de/product/example",
  checkedAt: new Date().toISOString(),
};

test("verified merchant offer passes with total and freshness", () => {
  const offer = validateProviderOffer(base);
  assert.ok(offer);
  assert.equal(offer.total, 303.99);
  assert.equal(offer.stale, false);
});

test("unverified offers are rejected, never displayed without a price", () => {
  assert.equal(validateProviderOffer({ ...base, price: 0 }), null);
  assert.equal(validateProviderOffer({ ...base, merchant: "" }), null);
  assert.equal(validateProviderOffer({ ...base, url: "http://example.com/x" }), null);
  assert.equal(validateProviderOffer({ ...base, checkedAt: "not-a-date" }), null);
});

test("prohibited products cannot enter public results", () => {
  for (const title of [
    "Marlboro cigarettes 20 pack",
    "Disposable vape 600 puffs",
    "Jack Daniels whiskey 0.7l",
    "Pork sausages 500g",
    "Shisha tobacco molasses",
  ]) {
    assert.equal(validateProviderOffer({ ...base, title }), null, title);
  }
});

test("ranking stays within currency and puts out-of-stock last", () => {
  const a = validateProviderOffer({ ...base, price: 310 })!;
  const b = validateProviderOffer({ ...base, price: 290 })!;
  const c = validateProviderOffer({ ...base, price: 100, stock: "out" })!;
  const d = validateProviderOffer({ ...base, currency: "IQD", price: 400000, shipping: 0 })!;
  assert.deepEqual(
    rankProviderOffers([a, c, d, b]).map((o) => o.price),
    [290, 310, 100, 400000],
  );
});

test("price formatting keeps currency explicit", () => {
  assert.equal(formatPrice(299, "EUR"), "299.00 €");
  assert.equal(formatPrice(150000, "IQD"), "150,000 IQD");
});
