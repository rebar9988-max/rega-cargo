import { execFileSync } from "node:child_process";
import { test } from "node:test";
// Temporary diagnostic: surface failing unit files as annotations. Remove before merge.
test("diagnostic: all unit files", () => {
  const files = ["src/lib/app-data/app-data.test.ts", "src/lib/app-data/readiness-schedule.test.ts", "src/lib/auth/sign-in-gate.test.ts", "src/lib/market/logic.test.ts", "src/lib/market/view.test.ts", "src/lib/flow.e2e.test.ts", "src/lib/ai/ai.test.ts", "src/modules/rl-ai/tests/assistant-service.test.ts", "src/lib/html-cache.test.ts", "src/lib/quote-search.test.ts", "src/lib/sw-rules.test.ts", "src/lib/ai/challenge.test.ts", "src/lib/images.test.ts", "src/lib/phone/format.test.ts", "src/lib/phone/session.server.test.ts", "src/lib/email-otp/email-otp.e2e.test.ts", "src/lib/email-otp/admin-scope.test.ts", "src/lib/admin/sign-in-notice.test.ts", "src/lib/admin/resource-names.test.ts", "src/lib/corridor.test.ts", "src/lib/shipments.test.ts", "src/lib/search/search.test.ts", "src/lib/brand-logos.test.ts", "src/lib/quote-token.test.ts", "src/lib/money.test.ts", "src/lib/lead-in.test.ts", "src/lib/rate-sheet.test.ts", "src/lib/orders/store-request.test.ts", "src/lib/numbers.test.ts", "src/lib/layout-lock.test.ts", "src/lib/compliance/db.test.ts", "src/lib/compliance/check.test.ts", "src/lib/compliance/market.e2e.test.ts", "src/lib/compliance/search.test.ts", "src/lib/compliance/scan.test.ts", "src/lib/compliance/no-switch.test.ts", "src/lib/requests/requests.e2e.test.ts", "src/lib/items-copy.test.ts", "src/lib/catalogue.test.ts", "src/lib/directory.test.ts", "src/lib/ref-home-data.test.ts", "src/lib/product-link/product-link.test.ts", "src/lib/product-link/ssrf.test.ts", "src/lib/product-link/safe-fetch.test.ts", "src/lib/product-link/extract.test.ts", "src/lib/orders/quote/calc.test.ts", "src/lib/orders/quote/proof.test.ts", "src/lib/orders/quote/screening.test.ts", "src/lib/orders/quote/bfm.e2e.test.ts", "src/lib/db-config.test.ts", "src/lib/i18n-coverage.test.ts", "src/lib/orders/draft.test.ts", "src/lib/auth/authority.test.ts", "src/lib/rate-limit.test.ts", "src/lib/business-profile.test.ts", "src/lib/admin/admin.e2e.test.ts", "src/lib/owner/owner.e2e.test.ts", "src/lib/owner/session-proof.test.ts", "tests/layout/dev-proxy.test.ts", "src/lib/owner/http.test.ts", "src/lib/chunk-recovery.test.ts", "src/lib/crm/crm.test.ts", "src/lib/crm/crm.e2e.test.ts", "src/lib/crm/schema.test.ts", "src/lib/finance/calculator.test.ts", "src/lib/finance/ledger.test.ts", "src/lib/finance/ledger.e2e.test.ts"];
  let failed = 0;
  for (const file of files) {
    try {
      execFileSync(process.execPath, ["--experimental-strip-types", "--test", file], { encoding: "utf8", stdio: "pipe" });
    } catch (error) {
      failed++;
      const out = `${error.stdout ?? ""}\n${error.stderr ?? ""}`;
      const lines = out.split("\n").filter(l => /fail|Error|Assertion|expected|actual/i.test(l)).slice(-15);
      for (const line of lines) process.stdout.write(`::error::DIAG FAIL ${file} ${line.slice(0,250)}\n`);
      if (!lines.length) process.stdout.write(`::error::DIAG FAIL ${file} (no detail)\n`);
    }
  }
  if (failed) throw new Error(`${failed} unit files failed`);
});
