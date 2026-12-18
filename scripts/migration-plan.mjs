// @ts-check
/**
 * Migration bookkeeping shared by the two appliers — `scripts/migrate.mjs`
 * (deploy, `readdir`) and `src/lib/db.ts` (PGLite preview, `import.meta.glob`).
 *
 * Applied files are keyed by BASENAME, so the same file applies once no matter
 * which directory it is globbed from. That is what makes the auth schema safe to
 * copy from `migrations/auth/` into `migrations/` when an app turns sign-in on:
 * a database that already has `0001_auth.sql` will not re-run it.
 *
 * Neither applier descends into subdirectories, so `migrations/auth/*.sql` is
 * out of scope for both until it is copied up.
 */

/**
 * Migrations the production Worker may apply itself at runtime (src/lib/db.ts,
 * via the Hyperdrive binding) on first database use after a deploy.
 *
 * Why this exists: Workers Builds has no build variables by design (a
 * DATABASE_URL build variable is shared by every branch build), so the
 * `db:migrate` step at the end of `npm run build` always skips in production
 * builds and new migrations never reached the production database on deploy
 * (0024 shipped in #223, /market errored, #226 added a fallback). The Worker
 * is the only production-only surface that already holds a database
 * connection: branch builds never deploy, so unreviewed code can never run
 * this. Only merged `main` code self-applies, after review.
 *
 * Admission rule: a migration may be listed here only when it is additive AND
 * idempotent (`add column if not exists`, `create index if not exists`, …),
 * so applying it to a database that already has the objects — or re-running
 * after a partial failure — is a no-op. Anything destructive, data-rewriting
 * or non-idempotent stays manual-only via `scripts/migrate.mjs` (DEPLOY.md).
 * Add each new qualifying migration here in the same PR that adds the file.
 */
export const RUNTIME_MIGRATIONS = [
  "0023_product_model_info.sql",
  "0024_price_finder_offers.sql",
];

/**
 * Allowlisted runtime migrations in `paths` not yet in `applied`, in apply
 * order. Same shape as pendingMigrations.
 * @param {Iterable<string>} paths
 * @param {Iterable<string>} applied
 * @returns {Array<{ name: string, path: string }>}
 */
export function pendingRuntimeMigrations(paths, applied) {
  const allowed = new Set(RUNTIME_MIGRATIONS);
  return pendingMigrations(paths, applied).filter(({ name }) => allowed.has(name));
}

/** The only branch whose builds may migrate the production database. */
export const PRODUCTION_BRANCH = "main";

/**
 * Whether `scripts/migrate.mjs` may touch DATABASE_URL in this environment.
 *
 * Workers Builds runs the same build command (`npm run build`, which ends in
 * `db:migrate`) for pull-request branches as for `main`, and its build
 * variables are not split by branch. A `DATABASE_URL` build variable would
 * therefore let unreviewed branch code migrate production. In any CI, only a
 * Workers Builds build of `main` may migrate; every other CI run (branch
 * builds, GitHub Actions, self-hosted runners) skips, even with a URL set.
 * Outside CI an operator running `npm run db:migrate` by hand is unaffected.
 * @param {Record<string, string | undefined>} env
 * @returns {{ run: boolean, reason: string }}
 */
export function migrationGate(env) {
  if (!env.DATABASE_URL) {
    return { run: false, reason: "DATABASE_URL not set" };
  }
  if (env.WORKERS_CI === "1") {
    return env.WORKERS_CI_BRANCH === PRODUCTION_BRANCH
      ? { run: true, reason: `Workers Builds production branch ${PRODUCTION_BRANCH}` }
      : {
          run: false,
          reason: `Workers Builds non-production branch "${env.WORKERS_CI_BRANCH ?? ""}"`,
        };
  }
  if (env.CI && env.CI !== "false" && env.CI !== "0") {
    return { run: false, reason: "CI outside Workers Builds never migrates" };
  }
  return { run: true, reason: "manual run outside CI" };
}

/**
 * The `_migrations` key for a migration path (or bare filename).
 * @param {string} path
 * @returns {string}
 */
export function migrationName(path) {
  return path.split("/").pop() ?? path;
}

/**
 * @param {string} path
 * @returns {boolean}
 */
export function isMigrationFile(path) {
  return path.endsWith(".sql");
}

/**
 * Migrations in `paths` that are not yet in `applied`, in apply order.
 * Non-`.sql` entries (a `readdir` also yields `migrations/auth/`) are dropped.
 * @param {Iterable<string>} paths
 * @param {Iterable<string>} applied
 * @returns {Array<{ name: string, path: string }>}
 */
export function pendingMigrations(paths, applied) {
  const done = new Set(applied);
  return [...paths]
    .filter(isMigrationFile)
    .map((path) => ({ name: migrationName(path), path }))
    .sort((a, b) => a.name.localeCompare(b.name))
    .filter(({ name }) => !done.has(name));
}
