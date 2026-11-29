/**
 * Internal cron authentication. The Worker's own scheduled() handler posts to /api/internal/crm-cron with an
 * HMAC over a timestamp, keyed by a value derived from the existing BETTER_AUTH_SECRET (no new secret). A request
 * without a valid, fresh signature is answered 404, so the route does not exist for anybody else.
 */
export const CRON_HEADER = "x-rl-crm-cron";
export const CRON_PATH = "/api/internal/crm-cron";
export const CRON_MAX_AGE_MS = 120_000;

const enc = new TextEncoder();

async function hmacHex(secret: string, message: string): Promise<string> {
  const key = await crypto.subtle.importKey("raw", enc.encode(`rl-crm-cron-v1\n${secret}`), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = new Uint8Array(await crypto.subtle.sign("HMAC", key, enc.encode(message)));
  return Array.from(sig, (b) => b.toString(16).padStart(2, "0")).join("");
}

/** Header value: `<unix ms>.<hex hmac>`. */
export async function signCron(secret: string, now = Date.now()): Promise<string> {
  return `${now}.${await hmacHex(secret, `POST ${CRON_PATH} ${now}`)}`;
}

function sameText(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export async function verifyCron(secret: string | undefined, header: string | null | undefined, now = Date.now()): Promise<boolean> {
  if (!secret || !header) return false;
  const m = /^(\d{10,16})\.([0-9a-f]{64})$/.exec(header);
  if (!m) return false;
  const at = Number(m[1]);
  if (!Number.isSafeInteger(at) || Math.abs(now - at) > CRON_MAX_AGE_MS) return false;
  return sameText(await hmacHex(secret, `POST ${CRON_PATH} ${at}`), m[2]);
}
