import { createServerFn } from "@tanstack/react-start";
import { BUILTIN_RATE, isStale, type EurIqdRate } from "./rate";

export type RateView = EurIqdRate & { stale: boolean };

/** Public: the current EUR -> IQD rate with its real date and source. Never throws. */
export const eurIqdRate = createServerFn({ method: "GET" }).handler(async (): Promise<RateView> => {
  const { currentRate } = await import("./rate.server");
  const rate = await currentRate();
  return { ...rate, stale: isStale(rate, Date.now()) };
});

/** Route loader: a failed call (offline, server error) shows the built-in rate with its real date. */
export async function loadRateView(): Promise<RateView> {
  try {
    return await eurIqdRate();
  } catch {
    return { ...BUILTIN_RATE, stale: true };
  }
}
