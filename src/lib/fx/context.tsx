import { createContext, useContext, type ReactNode } from "react";
import { BUILTIN_RATE } from "./rate";
import type { RateView } from "./api";

const RateContext = createContext<RateView>({ ...BUILTIN_RATE, stale: true });

export function RateProvider({ value, children }: { value: RateView; children: ReactNode }) {
  return <RateContext.Provider value={value}>{children}</RateContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components -- the hook belongs to its provider
export function useRate(): RateView {
  return useContext(RateContext);
}
