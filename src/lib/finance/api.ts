import { createServerFn } from "@tanstack/react-start";
import { phoneOrAuthMiddleware } from "../auth/middleware";

/** Finance operations are owner-only; manageFinance verifies SUPER_ADMIN on every call. */
export const financeApi = createServerFn({ method: "POST" })
  .middleware([phoneOrAuthMiddleware])
  .validator((input: Record<string, unknown>) => input)
  .handler(async ({ context, data }) => {
    try {
      const { allow } = await import("../rate-limit.server");
      if (!(await allow("finance"))) return { error: "rate-limited" };
      const { getSql } = await import("../db");
      const { manageFinance } = await import("./ledger.server");
      const { withFinanceSchema } = await import("./schema.server");
      const sql = await getSql();
      const loadMigration = async () => (await import("../../../migrations/0022_rl_finance_ledger.sql?raw")).default as string;
      return { result: JSON.stringify(await withFinanceSchema(sql, loadMigration, () => manageFinance(sql, context.userId, data))) };
    } catch (error) {
      const code = (error as { code?: unknown } | null)?.code;
      const known = new Set(["invalid","invalid-amount","invalid-precision","invalid-currency","invalid-rate","invalid-period","invalid-account","invalid-entry","forbidden","duplicate","unbalanced","insufficient-balance","period-closed","period-not-ended","empty-period","not-found","rates-unavailable","account-unavailable","rate-limited","stale-reference-rate"]);
      const message = (error as { code?: unknown } | null)?.code ?? (error as { message?: unknown } | null)?.message;
      const normalized = String(message ?? "unavailable");
      return { error: known.has(normalized) ? normalized : (code === "42501" ? "forbidden" : "unavailable"), field: (error as { field?: string } | null)?.field };
    }
  });
