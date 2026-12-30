import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { LANGS } from "./langs.ts";
import { GUEST_COPY } from "./orders/guest-copy.ts";
import { modelInfoCopy } from "./model-info.ts";
import { testAppHomeCopy } from "./test-app-home-copy.ts";

const src = new URL("../", import.meta.url);
const text = (file: string) => readFileSync(new URL(file, src), "utf8");
const today = /today|heute|ئەمڕۆ|\bîro\b|اليوم|امروز|bugün/i;

test("buying question: every language says yes and names both services", async () => {
  const no = /^(no|nein|na|نەخێر|لا|نه|hayır)[.،,!]/i;
  for (const { id } of LANGS) {
    const { faq, footnote } = (Object.values(await import(`./messages/${id}.ts`))[0] ?? {}) as {
      faq: { q: string; a: string }[];
      footnote: string;
    };
    assert.doesNotMatch(faq[0].a, no, id);
    assert.match(faq[0].a, /\(1\).*\(2\)/s, id);
    assert.doesNotMatch(footnote + faq[4].a, today, id);
    assert.doesNotMatch(footnote, /1[.,]?520/, id);
  }
});

test("no partnership wording and no third-party logo files", () => {
  for (const { id } of LANGS)
    assert.doesNotMatch(
      testAppHomeCopy(id).storesTitle,
      /six|sechs|شەش|şeş|ست علامات|شش|altı/i,
      id,
    );
  const files = readdirSync(new URL("../public/", src), { recursive: true }) as string[];
  assert.deepEqual(
    files.filter((f) => /(amazon|idealo|ebay|dhl|zalando|sephora|otto|zara|nivea)[^/]*\.(svg|webp|png|jpe?g)$/i.test(f)),
    [],
  );
  assert.equal(existsSync(new URL("../public/store-logos", src)), false);
});

test("the sample card has no price and no add-to-cart", () => {
  const card = text("components/model-info-card.tsx");
  assert.doesNotMatch(card, /EXAMPLE_PRICE|addToCart|189/);
  for (const { id } of LANGS) assert.ok(modelInfoCopy(id).adBadge && modelInfoCopy(id).demoNote, id);
});

test("the request form states in every language that nothing is bought or paid yet", () => {
  for (const { id } of LANGS) assert.ok(GUEST_COPY[id].notice.length > 60, id);
  assert.match(GUEST_COPY.en.notice, /not a confirmed purchase\. No payment is taken/);
});
