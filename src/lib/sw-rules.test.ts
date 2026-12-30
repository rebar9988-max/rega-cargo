import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const sw = readFileSync(new URL("../../public/sw.js", import.meta.url), "utf8");

test("service worker does not cache market or saved views and clears pages on sign-out", () => {
  assert.match(sw, /function pageKey/);
  assert.match(sw, /pathname \+ url\.search/);
  assert.doesNotMatch(sw, /PUBLIC_PAGES = \/\^\\\/\(\?:\|quote\|track\|stores\|market/);
  assert.match(sw, /rl-sign-out/);
  assert.match(sw, /params\.has\("saved"\)/);
});

test("web app manifest is installable with shortcuts and maskable icon", () => {
  const manifest = JSON.parse(
    readFileSync(new URL("../../public/manifest.webmanifest", import.meta.url), "utf8"),
  ) as {
    short_name: string;
    display: string;
    scope: string;
    start_url: string;
    icons: { sizes: string; purpose: string }[];
    shortcuts: { url: string }[];
  };
  assert.equal(manifest.short_name, "R&L");
  assert.equal(manifest.display, "standalone");
  assert.equal(manifest.scope, "/");
  assert.ok(manifest.start_url.startsWith("/"));
  assert.ok(manifest.icons.some((i) => i.sizes === "192x192" && i.purpose === "any"));
  assert.ok(manifest.icons.some((i) => i.sizes === "512x512" && i.purpose === "any"));
  assert.ok(manifest.icons.some((i) => i.purpose === "maskable"));
  assert.deepEqual(
    manifest.shortcuts.map((s) => s.url.split("?")[0]),
    ["/market", "/request", "/track", "/account"],
  );
});
