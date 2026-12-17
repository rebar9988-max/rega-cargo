import { useEffect } from "react";

/**
 * Registers /sw.js (offline-capable shell) once the page is idle. Never on localhost/dev.
 * Update path: check for a new worker on load and whenever the tab becomes visible again;
 * when a new worker takes control of a page that already had one, reload once so the new
 * release is what the visitor sees (at most one close/reopen). First install never reloads.
 */
export function ServiceWorkerSetup() {
  useEffect(() => {
    if (!("serviceWorker" in navigator) || import.meta.env.DEV) return;
    if (location.hostname === "localhost" || location.hostname === "127.0.0.1") return;
    let registration: ServiceWorkerRegistration | undefined;
    let reloading = false;
    const hadController = !!navigator.serviceWorker.controller;
    const onControllerChange = () => {
      if (!hadController || reloading) return;
      reloading = true;
      location.reload();
    };
    const checkForUpdate = () => {
      if (document.visibilityState === "visible") registration?.update().catch(() => undefined);
    };
    navigator.serviceWorker.addEventListener("controllerchange", onControllerChange);
    document.addEventListener("visibilitychange", checkForUpdate);
    const register = () => {
      navigator.serviceWorker
        .register("/sw.js", { scope: "/", updateViaCache: "none" })
        .then((reg) => {
          registration = reg;
          return reg.update();
        })
        .catch(() => undefined);
    };
    const idle = (window as { requestIdleCallback?: (cb: () => void) => void }).requestIdleCallback;
    if (document.readyState === "complete") (idle ?? setTimeout)(register);
    else window.addEventListener("load", () => (idle ?? setTimeout)(register), { once: true });
    return () => {
      navigator.serviceWorker.removeEventListener("controllerchange", onControllerChange);
      document.removeEventListener("visibilitychange", checkForUpdate);
    };
  }, []);
  return null;
}
