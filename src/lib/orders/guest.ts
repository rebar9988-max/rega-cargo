/** Requests sent without an account. Pure helpers, shared by the server functions and the tests. */
import type { StoreRequest } from "./store-request.ts";

/** `shipment_requests.user_id` of a guest: never a real account id, so no session can ever own it. */
export const GUEST_PREFIX = "guest:";
export const isGuestId = (id: string) => id.startsWith(GUEST_PREFIX);

async function sha256(text: string) {
  const bytes = new Uint8Array(
    await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text)),
  );
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

/** Stable per contact, so repeated requests of one person are one customer in the CRM. */
export async function guestId(data: Pick<StoreRequest, "phone" | "email">) {
  return GUEST_PREFIX + (await sha256(data.phone || data.email)).slice(0, 40);
}

/** The same request from the same person on the same day is one request (double tap, retry, reload). */
export async function requestKey(userId: string, data: StoreRequest, now = new Date()) {
  const { name: _name, ...rest } = data;
  void _name;
  return (await sha256(JSON.stringify([userId, now.toISOString().slice(0, 10), rest]))).slice(0, 64);
}

/** Hashed visitor address for the hourly counter; the address itself is never stored. */
export async function visitorKey(ip: string, salt: string) {
  return (await sha256(`${salt}|${ip}`)).slice(0, 32);
}
