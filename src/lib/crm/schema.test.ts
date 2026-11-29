import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { describe, it } from "node:test";
import type { Sql } from "../db.ts";
import { manageCrm } from "./handlers.server.ts";
import { CRM_MIGRATION, ensureCrmSchema, isMissingCrmTable, withCrmSchema } from "./schema.server.ts";

const root = new URL("../../../", import.meta.url);
const migration = readFileSync(new URL(`migrations/${CRM_MIGRATION}`, root), "utf8");

async function legacyDatabase() {
  const { PGlite } = await import("@electric-sql/pglite");
  const pg = new PGlite({ parsers: { 20: Number } });
  await pg.waitReady;
  await pg.exec("create table if not exists _migrations (name text primary key, applied_at timestamptz not null default now())");
  for (const file of readdirSync(new URL("migrations/", root)).filter((n) => n.endsWith(".sql") && n !== CRM_MIGRATION).sort()) await pg.exec(readFileSync(new URL(`migrations/${file}`, root), "utf8"));
  // Like node-postgres with no bind values, an empty-parameter query may hold several statements.
  const run = async (text: string, params: unknown[] = []) => (params.length ? (await pg.query(text, params)).rows : ((await pg.exec(text)).at(-1)?.rows ?? []));
  const sql = Object.assign(async (s: TemplateStringsArray, ...v: unknown[]) => {
    let text = s[0];
    for (let i = 0; i < v.length; i++) text += `$${i + 1}${s[i + 1]}`;
    return (await pg.query(text, v)).rows;
  }, { query: run }) as unknown as Sql;
  return { pg, sql };
}

describe("CRM schema self-provisioning", () => {
  it("recognises only a missing CRM table", () => {
    assert.equal(isMissingCrmTable({ code: "42P01", message: 'relation "crm_customers" does not exist' }), true);
    assert.equal(isMissingCrmTable({ code: "42P01", message: 'relation "orders" does not exist' }), false);
    assert.equal(isMissingCrmTable({ code: "23505", message: "crm_customers duplicate" }), false);
    assert.equal(isMissingCrmTable(null), false);
  });

  it("creates the tables for the owner on a database without migration 0021, records it, and is repeatable", async () => {
    const { pg, sql } = await legacyDatabase();
    await pg.query(`insert into user_roles(user_id, role, status) values ('own','super_admin','approved'), ('buy','buyer','approved')`);
    await assert.rejects(() => manageCrm(sql, "own", { op: "overview" }), (e: { code?: string }) => e.code === "42P01");

    let loaded = 0;
    const load = async () => {
      loaded++;
      return migration;
    };
    const overview = (await withCrmSchema(sql, load, () => manageCrm(sql, "own", { op: "overview" }))) as { customers: number };
    assert.equal(overview.customers, 0);
    assert.equal(loaded, 1);
    const names = (await pg.query<{ name: string }>("select name from _migrations")).rows.map((r) => r.name);
    assert.ok(names.includes(CRM_MIGRATION));

    await ensureCrmSchema(sql, migration);
    await withCrmSchema(sql, load, () => manageCrm(sql, "own", { op: "overview" }));
    assert.equal(loaded, 1, "no reload once the tables exist");
    const rows = (await pg.query<{ n: number }>("select count(*)::int as n from _migrations where name = $1", [CRM_MIGRATION])).rows;
    assert.equal(rows[0].n, 1);
    await pg.close();
  });

  it("never provisions for a non-owner (authority is checked before any CRM table is touched)", async () => {
    const { pg, sql } = await legacyDatabase();
    await pg.query(`insert into user_roles(user_id, role, status) values ('own','super_admin','approved'), ('buy','buyer','approved')`);
    let loaded = 0;
    const load = async () => {
      loaded++;
      return migration;
    };
    await assert.rejects(() => withCrmSchema(sql, load, () => manageCrm(sql, "buy", { op: "overview" })), (e: { code?: string }) => e.code === "forbidden");
    assert.equal(loaded, 0);
    const exists = (await pg.query<{ n: number }>("select count(*)::int as n from information_schema.tables where table_name = 'crm_customers'")).rows[0].n;
    assert.equal(exists, 0);
    await pg.close();
  });
});
