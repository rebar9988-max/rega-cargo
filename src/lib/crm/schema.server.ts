import type { Sql } from "../db.ts";

/** The migration file that owns the CRM tables (see migrations/0021_rl_crm.sql). */
export const CRM_MIGRATION = "0021_rl_crm.sql";
const LOCK_KEY = 7210021;

/**
 * True for Postgres "undefined_table" (42P01) raised on a CRM table — i.e. migration 0021 has not reached this
 * database yet. Workers Builds runs with no DATABASE_URL (by design, see docs/operations/cicd.md), so production
 * migrations are not applied by the build.
 */
export function isMissingCrmTable(error: unknown): boolean {
  const e = error as { code?: unknown; message?: unknown } | null;
  return e?.code === "42P01" && /crm_/.test(String(e?.message ?? ""));
}

/**
 * Applies migration 0021 from inside the Worker's own database connection and records it in `_migrations` under the
 * same name `scripts/migrate.mjs` uses, so a later deploy-time migration sees it as applied. The file is purely
 * additive and idempotent (`create … if not exists`), and everything runs as ONE simple-protocol multi-statement
 * query, which Postgres executes atomically; an advisory lock serialises concurrent first visits.
 *
 * Callers MUST have authorised the SUPER_ADMIN first. `manageCrm` does that before it touches any CRM table, so a
 * 42P01 can only be seen by an authorised owner.
 */
export async function ensureCrmSchema(sql: Sql, migrationText: string): Promise<void> {
  const text = [
    "create table if not exists _migrations (name text primary key, applied_at timestamptz not null default now());",
    `select pg_advisory_xact_lock(${LOCK_KEY});`,
    migrationText,
    `;insert into _migrations (name) values ('${CRM_MIGRATION}') on conflict (name) do nothing;`,
  ].join("\n");
  await sql.query(text);
}

/** Runs `fn`; if the CRM tables are missing, creates them once and retries. Any other error is rethrown unchanged. */
export async function withCrmSchema<T>(sql: Sql, loadMigration: () => Promise<string>, fn: () => Promise<T>): Promise<T> {
  try {
    return await fn();
  } catch (error) {
    if (!isMissingCrmTable(error)) throw error;
    await ensureCrmSchema(sql, await loadMigration());
    return await fn();
  }
}
