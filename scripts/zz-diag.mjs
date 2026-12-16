import { writeSync } from "node:fs";
import { isProhibitedQuery } from "../src/lib/compliance/check.ts";
import { LANGS } from "../src/lib/langs.ts";
import { refHomeCopy } from "../src/lib/ref-home-copy.ts";
for (const lang of LANGS) {
  const c = refHomeCopy(lang.id);
  for (const [k,v] of Object.entries(c)) {
    const s = JSON.stringify(v);
    if (isProhibitedQuery(s)) writeSync(1, `::error::PROHIB ${lang.id} ${k} ${s.slice(0,200)}\n`);
  }
}
process.exit(1);
