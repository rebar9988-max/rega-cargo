import { execFileSync } from "node:child_process";
import { writeSync } from "node:fs";
import { test } from "node:test";
// Temporary diagnostic at import time. Remove before merge.
const files = ["scripts/ai-usage-worker.test.mjs","scripts/brand-check.test.mjs","scripts/browser-smoke-verdict.test.mjs","scripts/check-auth-invariant.test.mjs","scripts/grok-pwa-plugin.test.mjs","scripts/layout-config.test.mjs","scripts/legacy-host.test.mjs","scripts/migration-plan.test.mjs","scripts/preview.test.mjs","scripts/project-identity-guard.test.mjs","scripts/project-memory.test.mjs","scripts/rl-ai-boundaries.test.mjs","scripts/sign-out-plan.test.mjs","scripts/split-wrangler-env.test.mjs","scripts/with-app-env.test.mjs","scripts/write-atomic.test.mjs"];
for (const file of files) {
  try { execFileSync(process.execPath, ["--test", file], {encoding:"utf8", stdio:"pipe"}); writeSync(1, `::notice::DIAG PASS ${file}\n`); }
  catch(e){ const out=`${e.stdout??""}\n${e.stderr??""}`; for(const l of out.split("\n").filter(x=>/fail|Error|assert|expected|actual|✖/i.test(x)).slice(-12)) writeSync(1, `::error::DIAG FAIL ${file} ${l.slice(0,250)}\n`); }
}
test("diagnostic marker", () => {});
