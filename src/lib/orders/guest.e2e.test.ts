import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { register } from "node:module";
import { after, describe, it } from "node:test";
import { PGlite } from "@electric-sql/pglite";

const root = new URL("../../../", import.meta.url);
const pg = new PGlite({ parsers: { 20: Number } });
await pg.waitReady;
for (const file of readdirSync(new URL("migrations/", root))
  .filter((name) => name.endsWith(".sql"))
  .sort()) {
  await pg.exec(readFileSync(new URL(`migrations/${file}`, root), "utf8"));
}
for (const file of readdirSync(new URL("migrations/dev/", root))
  .filter((name) => name.endsWith(".sql"))
  .sort()) {
  await pg.exec(readFileSync(new URL(`migrations/dev/${file}`, root), "utf8"));
}

async function getSql() {
  async function sql<T = Record<string, unknown>>(
    strings: TemplateStringsArray,
    ...values: unknown[]
  ) {
    let text = strings[0];
    for (let i = 0; i < values.length; i += 1) text += `$${i + 1}${strings[i + 1]}`;
    return (await pg.query<T>(text, values)).rows;
  }
  return Object.assign(sql, {
    query: async (text: string, params: unknown[] = []) => (await pg.query(text, params)).rows,
  });
}
(globalThis as { __phoneTestSql__?: typeof getSql }).__phoneTestSql__ = getSql;

const src = new URL("src/", root).href;
register(
  "data:text/javascript," +
    encodeURIComponent(`
      const SRC = ${JSON.stringify(src)};
      const DB = "data:text/javascript," + encodeURIComponent("export const getSql = () => globalThis.__phoneTestSql__();");
      export async function resolve(specifier, context, next) {
        if (specifier === "@/lib/db") return { url: DB, shortCircuit: true };
        const local = specifier.startsWith("@/") ? SRC + specifier.slice(2) : specifier;
        const relative = local.startsWith(".") || local.startsWith("file:") || local !== specifier;
        if (!relative || /\\.[cm]?[jt]sx?$/.test(local)) return next(local, context);
        for (const ext of [".ts", ".tsx", "/index.ts"]) {
          try { return await next(local + ext, context); } catch {}
        }
        return next(local, context);
      }
    `),
);

process.env.NODE_ENV = "test";
process.env.PHONE_CODE_SECRET = "guest-test-secret";

const orders = await import("./handlers.server.ts");
const requests = await import("../requests/handlers.server.ts");
const { guestId, requestKey, visitorKey, isGuestId } = await import("./guest.ts");
const { validateStoreRequest } = await import("./store-request.ts");
const { syncRequests } = await import("../crm/service.server.ts");
type StoreRequest = import("./store-request.ts").StoreRequest;

const sql = await getSql();
after(() => pg.close());
await sql`insert into phone_users(id, phone, name, pin_hash, pin_salt) values ('own', '+9647501234501', 'Owner', 'x', 'x'), ('other', '+9647501234502', 'Other', 'x', 'x')`;
await sql`insert into user_roles(user_id, role, status) values ('own', 'super_admin', 'approved')`;

const form = (extra: Record<string, unknown> = {}): StoreRequest => {
  const checked = validateStoreRequest(
    {
      intent: "buy",
      url: "https://www.zalando.de/p/1",
      qty: "2",
      size: "42",
      color: "black",
      notes: "gift",
      dest: "ebl",
      name: "Test Guest",
      phone: "+4915112345678",
      email: "guest@example.com",
      ...extra,
    },
    null,
    { requireName: true },
  );
  assert.ok(checked.ok, JSON.stringify(checked));
  return checked.data;
};
async function send(data: StoreRequest, ip = "203.0.113.1") {
  const id = await guestId(data);
  return orders.submitRequest(id, "store", { ...data, declared: true }, null, {
    idempotencyKey: await requestKey(id, data),
    visitor: await visitorKey(ip, "salt"),
  });
}
const code = (err: unknown) => (err as { code?: string }).code;

describe("a guest request, from the form to the owner", () => {
  let ref = "";
  it("is saved without an account and a repeated submit returns the same code", async () => {
    const first = await send(form());
    assert.ok("id" in first && first.id, JSON.stringify(first));
    ref = first.id;
    assert.match(ref, /^RG-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]{4}$/);
    const again = await send(form());
    assert.ok("id" in again && again.id === ref);
    const rows = await sql<{ user_id: string; name: string; phone: string; payload: string }>`
      select user_id, name, phone, payload from shipment_requests where user_id like 'guest:%'`;
    assert.equal(rows.length, 1);
    assert.ok(isGuestId(rows[0].user_id));
    assert.deepEqual([rows[0].name, rows[0].phone], ["Test Guest", "+4915112345678"]);
    assert.equal((await sql`select 1 from declarations where user_id like 'guest:%'`).length, 1);
  });

  it("the owner sees it with contact details; nobody else and no public page does", async () => {
    const list = await requests.staffRequests("own");
    assert.equal(list[0].ref, ref);
    const detail = await requests.requestDetail("own", ref);
    assert.deepEqual(detail.contact, {
      name: "Test Guest",
      phone: "+4915112345678",
      email: "guest@example.com",
    });
    assert.equal(detail.guest, true);
    assert.deepEqual([detail.item.size, detail.item.color, detail.item.qty], ["42", "black", 2]);
    await assert.rejects(requests.requestDetail("other", ref), (e) => code(e) === "notfound");
    await assert.rejects(requests.staffRequests("other"), (e) => code(e) === "forbidden");
    const open = JSON.stringify(await orders.lookupTracking(ref));
    assert.match(open, /received/);
    for (const secret of ["Test Guest", "4915112345678", "guest@example.com", "zalando", "gift"])
      assert.ok(!open.includes(secret), secret);
  });

  it("reaches the owner CRM with name, phone and email", async () => {
    await syncRequests(sql as never);
    const [customer] = await sql<{ name: string; phone: string; email: string }>`
      select name, phone, email from crm_customers where user_ref like 'user:guest:%'`;
    assert.deepEqual(
      [customer.name, customer.phone, customer.email],
      ["Test Guest", "+4915112345678", "guest@example.com"],
    );
  });

  it("nothing is bought before the full quote is approved; staff record a guest's yes", async () => {
    await assert.rejects(requests.staffRecordApproval("own", { ref }), (e) => code(e) === "invalid");
    await assert.rejects(requests.staffSetStatus("own", { ref, status: "in_transit" }));
    await requests.staffQuote("own", { ref, amountIqd: 90000, customsIncluded: false });
    await assert.rejects(requests.staffRecordApproval("other", { ref }), (e) => code(e) === "forbidden");
    await requests.staffRecordApproval("own", { ref });
    assert.equal((await requests.requestDetail("own", ref)).status, "accepted");
    await requests.staffSetStatus("own", { ref, status: "in_transit" });
  });

  it("an account holder's quote can never be accepted by staff", async () => {
    const made = await orders.submitRequest("other", "store", { ...form(), declared: true }, null);
    assert.ok("id" in made);
    await requests.staffQuote("own", { ref: made.id, amountIqd: 90000, customsIncluded: false });
    await assert.rejects(
      requests.staffRecordApproval("own", { ref: made.id }),
      (e) => code(e) === "forbidden",
    );
  });

  it("prohibited goods stay blocked for guests", async () => {
    const result = await send(form({ notes: "2 bottles of vodka", phone: "+4915100000001" }));
    assert.deepEqual(result, { error: "prohibited" });
  });

  it("limits one contact and one visitor per hour", async () => {
    const results = [];
    for (let i = 0; i < 6; i++)
      results.push(await send(form({ phone: "+4915100000002", qty: String(i + 1) }), "198.51.100.7"));
    assert.equal(results.filter((r) => "id" in r).length, 5);
    assert.deepEqual(results[5], { error: "rate" });
    const many = [];
    for (let i = 0; i < 21; i++)
      many.push(await send(form({ phone: `+49151000010${10 + i}` }), "198.51.100.8"));
    assert.equal(many.filter((r) => "id" in r).length, 20);
    assert.deepEqual(many[20], { error: "rate" });
    const keys = await sql<{ key: string }>`select key from rate_counters`;
    assert.ok(keys.every((k) => !k.key.includes("198.51.100")), "no raw address is stored");
  });
});
