import { execFileSync } from "node:child_process";
import { writeSync } from "node:fs";
// Temporary diagnostic. Remove before merge; restore package.json test script.
const cmds = [
  [process.execPath, ["--test", "scripts/ai-usage-worker.test.mjs","scripts/brand-check.test.mjs","scripts/browser-smoke-verdict.test.mjs","scripts/check-auth-invariant.test.mjs","scripts/grok-pwa-plugin.test.mjs","scripts/layout-config.test.mjs","scripts/legacy-host.test.mjs","scripts/migration-plan.test.mjs","scripts/preview.test.mjs","scripts/project-identity-guard.test.mjs","scripts/project-memory.test.mjs","scripts/rl-ai-boundaries.test.mjs","scripts/sign-out-plan.test.mjs","scripts/split-wrangler-env.test.mjs","scripts/with-app-env.test.mjs","scripts/write-atomic.test.mjs"]],
];
const src = "src/lib/app-data/app-data.test.ts src/lib/app-data/readiness-schedule.test.ts src/lib/auth/sign-in-gate.test.ts src/lib/market/logic.test.ts src/lib/market/view.test.ts src/lib/flow.e2e.test.ts src/lib/ai/ai.test.ts src/modules/rl-ai/tests/assistant-service.test.ts src/lib/html-cache.test.ts src/lib/quote-search.test.ts src/lib/sw-rules.test.ts src/lib/ai/challenge.test.ts src/lib/images.test.ts src/lib/phone/format.test.ts src/lib/phone/session.server.test.ts src/lib/email-otp/email-otp.e2e.test.ts src/lib/email-otp/admin-scope.test.ts src/lib/admin/sign-in-notice.test.ts src/lib/admin/resource-names.test.ts src/lib/corridor.test.ts src/lib/shipments.test.ts src/lib/search/search.test.ts src/lib/brand-logos.test.ts src/lib/quote-token.test.ts src/lib/money.test.ts src/lib/lead-in.test.ts src/lib/rate-sheet.test.ts src/lib/orders/store-request.test.ts src/lib/numbers.test.ts src/lib/layout-lock.test.ts src/lib/compliance/db.test.ts src/lib/compliance/check.test.ts src/lib/compliance/market.e2e.test.ts src/lib/compliance/search.test.ts src/lib/compliance/scan.test.ts src/lib/compliance/no-switch.test.ts src/lib/requests/requests.e2e.test.ts src/lib/items-copy.test.ts src/lib/catalogue.test.ts src/lib/directory.test.ts src/lib/ref-home-data.test.ts src/lib/product-link/product-link.test.ts src/lib/product-link/ssrf.test.ts src/lib/product-link/safe-fetch.test.ts src/lib/product-link/extract.test.ts src/lib/orders/quote/calc.test.ts src/lib/orders/quote/proof.test.ts src/lib/orders/quote/screening.test.ts src/lib/orders/quote/bfm.e2e.test.ts src/lib/db-config.test.ts src/lib/i18n-coverage.test.ts src/lib/orders/draft.test.ts src/lib/auth/authority.test.ts src/lib/rate-limit.test.ts src/lib/business-profile.test.ts src/lib/admin/admin.e2e.test.ts src/lib/owner/owner.e2e.test.ts src/lib/owner/session-proof.test.ts tests/layout/dev-proxy.test.ts src/lib/owner/http.test.ts src/lib/chunk-recovery.test.ts src/lib/crm/crm.test.ts src/lib/crm/crm.e2e.test.ts src/lib/crm/schema.test.ts src/lib/finance/calculator.test.ts src/lib/finance/ledger.test.ts src/lib/finance/ledger.e2e.test.ts".split(" ");
for (const f of src) cmds.push([process.execPath, ["--experimental-strip-types","--test",f]]);
let failed=0;
for (const [bin,args] of cmds) {
  const label=args[args.length-1];
  try { execFileSync(bin,args,{encoding:"utf8",stdio:"pipe"}); }
  catch(e){ failed++; const out=`${e.stdout??""}\n${e.stderr??""}`;
    for(const l of out.split("\n").filter(x=>/✖|fail|Error|assert|expected|actual/i.test(x)).slice(-20)) writeSync(1,`::error::DIAG ${label} ${l.slice(0,280)}\n`);
  }
}
writeSync(1,`::notice::DIAG DONE failed=${failed}\n`);
process.exit(failed?1:0);
