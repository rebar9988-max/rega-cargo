import { createServerFn } from "@tanstack/react-start";

/**
 * Whether the labelled example model-info card shows on the homepage.
 * Owner toggle: bfm_settings key `model_info.example_card` (enum on/off,
 * default on), edited in /dr price control. Public read: only this one
 * display flag is exposed, never any other setting. Fails open to showing
 * the clearly labelled example if the read fails.
 */
export const modelInfoExampleVisible = createServerFn({ method: "GET" }).handler(async () => {
  try {
    const { allow } = await import("@/lib/rate-limit.server");
    if (!(await allow("model-info-example"))) return { show: true };
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const rows = await sql<{ value: unknown }>`
      select value from bfm_settings where key = 'model_info.example_card' limit 1`;
    return { show: rows[0]?.value !== "off" };
  } catch {
    return { show: true };
  }
});
