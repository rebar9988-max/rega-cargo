import type { Sql } from "../db.ts";

export const FINANCE_MIGRATION = "0022_rl_finance_ledger.sql";
const LOCK_KEY = 7210022;

function missingFinanceTable(error: unknown): boolean {
  const e = error as { code?: unknown; message?: unknown } | null;
  return e?.code === "42P01" && /finance_/.test(String(e?.message ?? ""));
}

async function ensureFinanceSchema(sql: Sql, migrationText: string) {
  await sql.query([
    "create table if not exists _migrations (name text primary key, applied_at timestamptz not null default now());",
    `select pg_advisory_xact_lock(${LOCK_KEY});`,
    migrationText,
    `;insert into _migrations (name) values ('${FINANCE_MIGRATION}') on conflict (name) do nothing;`,
  ].join("\n"));
}

/** Caller must authorize the owner before fn touches finance tables. */
export async function withFinanceSchema<T>(sql: Sql, loadMigration: () => Promise<string>, fn: () => Promise<T>): Promise<T> {
  try {
    return await fn();
  } catch (error) {
    if (!missingFinanceTable(error)) throw error;
    await ensureFinanceSchema(sql, await loadMigration());
    return fn();
  }
}
