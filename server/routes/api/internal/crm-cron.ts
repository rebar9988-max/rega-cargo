import { CRON_HEADER, verifyCron } from "../../../../src/lib/crm/cron-auth";

const notFound = () => new Response("Not found", { status: 404, headers: { "cache-control": "no-store" } });

/**
 * CRM scheduler tick. Reached only by the Worker's own scheduled() handler (scripts/legacy-host.mjs), which signs the
 * call with an HMAC derived from BETTER_AUTH_SECRET. Anyone else gets a plain 404, as if the route did not exist.
 */
export default async function crmCronRoute(event: { req: Request }) {
  const env = (globalThis as { __env__?: { BETTER_AUTH_SECRET?: unknown } }).__env__;
  const raw = typeof env?.BETTER_AUTH_SECRET === "string" ? env.BETTER_AUTH_SECRET : process.env.BETTER_AUTH_SECRET;
  const secret = raw?.trim() || undefined;
  if (event.req.method !== "POST" || !(await verifyCron(secret, event.req.headers.get(CRON_HEADER)))) return notFound();
  try {
    const { getSql } = await import("../../../../src/lib/db");
    const { runAll } = await import("../../../../src/lib/crm/automation.server");
    const outcomes = await runAll(await getSql());
    const failed = outcomes.filter((o) => o.status === "failed").length;
    return Response.json({ ok: failed === 0, jobs: outcomes.length, failed, ran: outcomes.filter((o) => o.status === "ok").length }, { status: failed === 0 ? 200 : 500, headers: { "cache-control": "no-store" } });
  } catch {
    return Response.json({ ok: false, error: "unavailable" }, { status: 503, headers: { "cache-control": "no-store" } });
  }
}
