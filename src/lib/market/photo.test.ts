import assert from "node:assert/strict";
import { test } from "node:test";
import { cleanImage } from "../market.ts";
import { PHOTO_MAX_CHARS, PHOTO_PREFIX, isStoredPhoto, photoBytes } from "./photo.ts";

const jpeg = PHOTO_PREFIX + Buffer.from([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3, 4]).toString("base64");

test("product photos: small JPEG data only", () => {
  assert.equal(cleanImage(jpeg), jpeg);
  assert.deepEqual([...photoBytes(jpeg)!.slice(0, 3)], [0xff, 0xd8, 0xff]);
  for (const bad of [
    "data:image/svg+xml;base64,PHN2Zz4=",
    "data:text/html;base64,PHNjcmlwdD4=",
    PHOTO_PREFIX + "PHN2Zz4=",
    jpeg + '"><script>',
    PHOTO_PREFIX + "/9j/" + "A".repeat(PHOTO_MAX_CHARS),
    "https://example.com/x.jpg",
  ]) {
    assert.equal(isStoredPhoto(bad), false, bad.slice(0, 40));
    assert.equal(photoBytes(bad), null);
    assert.throws(() => cleanImage(bad), /invalid/, bad.slice(0, 40));
  }
});
