import { createServerFn } from "@tanstack/react-start";
import { phoneOrAuthMiddleware } from "@/lib/auth/middleware";
import { MarketError } from "@/lib/market";

function fail(err: unknown) {
  if (err instanceof MarketError) return { error: err.code };
  console.error("[orders]", err instanceof Error ? err.message : "failed");
  return { error: "unavailable" };
}

/** Prices a shipment on the server and returns a signed 30-minute quote token. */
export const issueQuote = createServerFn({ method: "POST" })
  .validator((input: Record<string, unknown>) => input)
  .handler(async ({ data }) => {
    const { allow, serverSecret } = await import("@/lib/rate-limit.server");
    const { priceQuote, signQuote } = await import("@/lib/quote-token");
    if (!(await allow("quote"))) return { error: "rate" as const };
    const secret = serverSecret("QUOTE_SECRET");
    if (!secret) return { error: "unavailable" as const };
    const priced = priceQuote(data);
    if (!priced) return { error: "invalid" as const };
    const { token, payload } = await signQuote(priced, secret);
    return { token, total: payload.total, chargeable: payload.chargeable, exp: payload.exp };
  });

/** Books a quote. Only a valid signed token is accepted; the client sends no price. */
export const orderQuote = createServerFn({ method: "POST" })
  .validator((input: Record<string, unknown>) => input)
  .handler(async ({ data }) => {
    const { allow, serverSecret } = await import("@/lib/rate-limit.server");
    const { quoteBookingKey, verifyQuote } = await import("@/lib/quote-token");
    const { setResponseStatus } = await import("@tanstack/react-start/server");
    if (!(await allow("book"))) {
      setResponseStatus(429);
      return { error: "rate" as const };
    }
    if (data.declared !== true) {
      setResponseStatus(400);
      return { error: "declare" as const };
    }
    const secret = serverSecret("QUOTE_SECRET");
    if (!secret) return { error: "unavailable" as const };
    // Signature and expiry are checked before auth, so a tampered or expired quote is always refused.
    const quote = await verifyQuote(data.quote, secret);
    if (!quote) {
      setResponseStatus(400);
      return { error: "expired" as const };
    }
    const { resolveUserId } = await import("@/lib/auth/resolve-user.server");
    const userId = await resolveUserId();
    if (!userId) {
      setResponseStatus(401);
      return { error: "signin" as const };
    }
    const contents = typeof data.contents === "string" ? data.contents.slice(0, 20) : "personal";
    const { submitRequest } = await import("./handlers.server");
    // One booking per signed quote: replaying the same token returns the first request.
    return submitRequest(
      userId,
      "quote",
      { ...quote, contents, declared: true },
      Math.round(quote.total),
      { idempotencyKey: quoteBookingKey(String(data.quote)) },
    );
  });

/**
 * Buy / ship request from /stores/request, with or without an account. Order of checks:
 * per-IP rate limit (HTTP 429), bot gate (Turnstile or signed token) and honeypot, strict
 * validation, then for guests an hourly limit per visitor and per contact. Only the validated
 * minimal fields are stored; a guest request is never attached to an account.
 */
export const orderStore = createServerFn({ method: "POST" })
  .validator((input: Record<string, unknown>) => input)
  .handler(async ({ data }) => {
    const { allow, clientIp, serverSecret } = await import("@/lib/rate-limit.server");
    const { setResponseStatus } = await import("@tanstack/react-start/server");
    if (!(await allow("request"))) {
      setResponseStatus(429);
      return { error: "rate" as const };
    }
    const { verifyGate } = await import("@/lib/ai/gate.server");
    if (!(await verifyGate({ token: data.token, turnstile: data.turnstile }, await clientIp()))) {
      setResponseStatus(403);
      return { error: "forbidden" as const };
    }
    // Honeypot: people never see this field, form-filling bots do.
    if (data.website != null && data.website !== "") {
      setResponseStatus(403);
      return { error: "forbidden" as const };
    }
    // The contents declaration is mandatory, as for quote bookings and move requests.
    if (data.declared !== true) {
      setResponseStatus(400);
      return { error: "declare" as const };
    }
    // Reject bad input (links, quantity, destination) before touching auth or the database.
    const { validateStoreRequest } = await import("./store-request");
    const shape = validateStoreRequest(data, null, { requireContact: false });
    if (!shape.ok) {
      setResponseStatus(400);
      return { error: shape.error };
    }
    const { resolveUserId } = await import("@/lib/auth/resolve-user.server");
    const account = await resolveUserId().catch(() => null);
    let sessionPhone: string | null = null;
    if (account) {
      try {
        const { phoneMe } = await import("@/lib/phone/session.server");
        sessionPhone = (await phoneMe())?.phone ?? null;
      } catch {
        sessionPhone = null;
      }
    }
    const checked = validateStoreRequest(data, sessionPhone, { requireName: !account });
    if (!checked.ok) {
      setResponseStatus(400);
      return { error: checked.error };
    }
    const { guestId, requestKey, visitorKey } = await import("./guest");
    const userId = account ?? (await guestId(checked.data));
    const { submitRequest } = await import("./handlers.server");
    const result = await submitRequest(userId, "store", { ...checked.data, declared: true }, null, {
      idempotencyKey: await requestKey(userId, checked.data),
      visitor: account ? null : await visitorKey(await clientIp(), serverSecret("QUOTE_SECRET") ?? "rl"),
    });
    if ("error" in result && result.error === "rate") setResponseStatus(429);
    return result;
  });

export const orderTrack = createServerFn({ method: "GET" })
  .validator((input: { id: string }) => input)
  .handler(async ({ data }) => {
    const { allow } = await import("@/lib/rate-limit.server");
    if (!(await allow("track"))) return { error: "rate" as const };
    const { lookupTracking } = await import("./handlers.server");
    return lookupTracking(String(data.id ?? ""));
  });

export const orderAdmin = createServerFn({ method: "GET" })
  .middleware([phoneOrAuthMiddleware])
  .handler(async ({ context }) => {
    try {
      const { adminOrders } = await import("./handlers.server");
      return { orders: await adminOrders(context.userId) };
    } catch (err) {
      return fail(err);
    }
  });

export const orderAdminSet = createServerFn({ method: "POST" })
  .middleware([phoneOrAuthMiddleware])
  .validator((input: { id: string; status: string }) => input)
  .handler(async ({ data, context }) => {
    try {
      const { adminOrderStatus } = await import("./handlers.server");
      return await adminOrderStatus(context.userId, data.id, data.status);
    } catch (err) {
      return fail(err);
    }
  });
