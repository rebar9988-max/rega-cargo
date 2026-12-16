import { execFileSync } from "node:child_process";
import { test } from "node:test";

// Temporary diagnostic: surface which unit test file fails as workflow annotations,
// because job logs are admin-only. Remove once the redesign gate is green.
test("diagnostic: suspected unit files", () => {
  const files = [
    "src/lib/corridor.test.ts",
    "src/lib/market/view.test.ts",
    "src/lib/rate-sheet.test.ts",
    "src/lib/layout-lock.test.ts",
    "src/lib/numbers.test.ts",
    "src/lib/i18n-coverage.test.ts",
    "src/lib/ref-home-data.test.ts",
    "src/lib/catalogue.test.ts",
    "src/lib/directory.test.ts",
    "src/lib/money.test.ts",
    "src/lib/shipments.test.ts",
    "src/lib/sw-rules.test.ts",
  ];
  for (const file of files) {
    try {
      execFileSync(
        process.execPath,
        ["--experimental-strip-types", "--test", file],
        { encoding: "utf8", stdio: "pipe" },
      );
      process.stdout.write(`::notice::DIAG PASS ${file}\n`);
    } catch (error) {
      const out = `${error.stdout ?? ""}\n${error.stderr ?? ""}`;
      for (const line of out.split("\n").slice(-40))
        process.stdout.write(`::error::DIAG FAIL ${file} ${line.slice(0, 300)}\n`);
      throw error;
    }
  }
});
