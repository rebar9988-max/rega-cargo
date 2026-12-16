import { execFileSync } from "node:child_process";
import { test } from "node:test";
// Temporary diagnostic: surface lint failures as annotations. Remove before merge.
test("diagnostic: lint", () => {
  try {
    execFileSync("npx", ["eslint", ".", "--format", "unix"], { encoding: "utf8", stdio: "pipe" });
  } catch (error) {
    const out = `${error.stdout ?? ""}\n${error.stderr ?? ""}`;
    for (const line of out.split("\n").filter(Boolean).slice(0, 40))
      process.stdout.write(`::error::DIAG LINT ${line.slice(0, 300)}\n`);
    throw error;
  }
});
