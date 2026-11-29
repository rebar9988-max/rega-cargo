import { createServerFn } from "@tanstack/react-start";
import { phoneOrAuthMiddleware } from "../auth/middleware";

/** Owner-only CRM console API. Every call re-checks SUPER_ADMIN authority in the database. */
export const crmApi = createServerFn({ method: "POST" })
  .middleware([phoneOrAuthMiddleware])
  .validator((input: Record<string, unknown>) => input)
  .handler(async ({ context, data }) => {
    try {
      const { getSql } = await import("../db");
      const { manageCrm } = await import("./handlers.server");
      return { result: JSON.stringify(await manageCrm(await getSql(), context.userId, data)) };
    } catch (error) {
      const code = (error as { code?: unknown } | null)?.code;
      const known = code === "invalid" || code === "notfound" || code === "duplicate" || code === "forbidden";
      return { error: known ? String(code) : "unavailable", field: (error as { field?: string } | null)?.field };
    }
  });
