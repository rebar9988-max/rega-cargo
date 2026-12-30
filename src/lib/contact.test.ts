import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { CONTACT_EMAIL, whatsappHref } from "./contact.ts";

test("WhatsApp link exists only for a real international number", () => {
  for (const none of ["", " ", "+", "0750 123 4567", "49151", "+0151234567"]) assert.equal(whatsappHref(none), null, none);
  assert.equal(whatsappHref("+49 151 2345678"), "https://wa.me/491512345678");
});

test("the contact address is written in one source file only", () => {
  const root = new URL("../", import.meta.url);
  const hits = (readdirSync(root, { recursive: true }) as string[])
    .filter((name) => /\.tsx?$/.test(name) && !/\.test\.ts$/.test(name))
    .filter((name) => readFileSync(new URL(name, root), "utf8").includes(CONTACT_EMAIL));
  assert.deepEqual(hits, ["lib/contact.ts"]);
});
