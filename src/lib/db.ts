import {
  pendingMigrations,
  pendingRuntimeMigrations,
} from "../../scripts/migration-plan.mjs";
import { isWorkersRuntime, resolveDatabaseUrl } from "./db-config.server";

/** Which database backend is active. */
export type DbSource = "neon" | "pglite";

// An empty/whitespace DATABASE_URL (an easy misconfig in deploy UIs) must mean
// "unset" — otherwise production would silently run on the PGLite fallback.
// On Cloudflare Workers this is the Hyperdrive binding (or a DATABASE_URL
// secret) — see db-config.server.ts. Resolved per call, never at module load:
// workerd evaluates lazily imported chunks in global scope, where reading
// `HYPERDRIVE.connectionString` throws "Disallowed operation called within
// global scope".

/**
 * Active backend: real **Neon** when `DATABASE_URL` is set (deployed / configured
 * sandbox), otherwise a local embedded **PGLite** (Postgres compiled to WASM) so
 * the app has a working database even with nothing configured — the live preview
 * included. Swap in Neon later by just setting `DATABASE_URL`; no code changes.
 */
export function dbSource(): DbSource {
  return resolveDatabaseUrl() ? "neon" : "pglite";
}

/**
 * Minimal shared SQL surface, satisfied by both Neon and PGLite. Both the
 * tagged-template and `.query()` forms resolve to an array of row objects:
 *
 *   const sql = await getSql();
 *   const rows = await sql`select * from todos where id = ${id}`; // parameterized
 *   const rows2 = await sql.query("select * from todos where id = $1", [id]);
 */
export interface Sql {
  <T = Record<string, unknown>>(
    strings: TemplateStringsArray,
    ...values: unknown[]
  ): Promise<T[]>;
  query<T = Record<string, unknown>>(
    text: string,
    params?: unknown[],
  ): Promise<T[]>;
}

/**
 * Init state lives on globalThis as promises: dev HMR creates new instances of
 * this module, and two instances racing module-level state would open a second
 * pool or run two concurrent PGLite migration passes (whose duplicate
 * `_migrations` insert rejects — and would get memoized, poisoning every later
 * `getSql()`). A failed init clears its slot so the next call retries.
 */
const globalRef = globalThis as typeof globalThis & {
  __pgSqlPromise__?: Promise<Sql>;
  __pgliteInstance__?: Promise<import("@electric-sql/pglite").PGlite>;
  __pgliteMigrateChain__?: Promise<void>;
  __workersMigratePromise__?: Promise<void>;
  __workersMigrateRetryAt__?: number;
};

/**
 * Result-type parity: Postgres sends every value as text plus a type OID — the
 * JS value is the DRIVER's parsing choice, and pg and PGLite disagree (pg:
 * int8 -> string, date -> local-midnight Date; PGLite: int8 -> BigInt, which
 * JSON.stringify rejects, date -> UTC Date). Normalize both so preview and
 * production return identical, JSON-safe shapes:
 *   int8/bigint (incl. count(*)) -> number (past 2^53 loses precision — cast
 *                                   `::text` if you ever need huge integers)
 *   date                         -> 'YYYY-MM-DD' string
 *   interval                     -> Postgres interval text
 * numeric already comes back as a string on both (arbitrary precision).
 */
const OID_INT8 = 20;
const OID_DATE = 1082;
const OID_INTERVAL = 1186;
const identity = (v: string) => v;

type Run = <T>(text: string, params: unknown[]) => Promise<T[]>;

/** Wrap a query runner in the tagged-template + `.query()` `Sql` surface. */
function toSql(run: Run): Sql {
  const sql = (async <T = Record<string, unknown>>(
    strings: TemplateStringsArray,
    ...values: unknown[]
  ): Promise<T[]> => {
    // Rebuild with $1, $2, … placeholders so values stay parameterized.
    let text = strings[0];
    for (let i = 0; i < values.length; i += 1) text += `$${i + 1}${strings[i + 1]}`;
    return run<T>(text, values);
  }) as unknown as Sql;
  sql.query = <T = Record<string, unknown>>(text: string, params: unknown[] = []) =>
    run<T>(text, params);
  return sql;
}

/** Bundled migration SQL by path (no runtime fs on Workers or PGLite). */
function migrationFiles(): Record<string, string> {
  return import.meta.glob("/migrations/*.sql", {
    query: "?raw",
    import: "default",
    eager: true,
  }) as Record<string, string>;
}

/**
 * Production self-migration: apply allowlisted additive/idempotent migrations
 * (RUNTIME_MIGRATIONS in scripts/migration-plan.mjs) through the Worker's own
 * Hyperdrive connection, once per isolate, before the first query that needs
 * them. Workers Builds carries no DATABASE_URL build variable, so the build's
 * `db:migrate` step skips and deploys alone never migrated production; branch
 * builds never deploy, so only merged main code can run this.
 *
 * One transaction under an advisory xact lock: concurrent isolates serialize,
 * the applied set is re-read inside the lock, and a failure rolls everything
 * back. Fail-open with a cooldown — a migration error is logged and queries
 * proceed (handlers keep their pre-migration fallbacks), then a later query
 * retries; it never takes the catalogue down with it.
 */
function ensureWorkersMigrations(Client: typeof import("pg").Client): Promise<void> {
  if (globalRef.__workersMigratePromise__) return globalRef.__workersMigratePromise__;
  if (Date.now() < (globalRef.__workersMigrateRetryAt__ ?? 0)) return Promise.resolve();
  const pass = (async () => {
    const files = migrationFiles();
    const client = new Client({ connectionString: resolveDatabaseUrl() });
    await client.connect();
    try {
      await client.query("BEGIN");
      try {
        await client.query("SELECT pg_advisory_xact_lock($1)", [727_024]);
        await client.query("SET LOCAL lock_timeout = '5s'");
        await client.query("SET LOCAL statement_timeout = '30s'");
        await client.query(
          "CREATE TABLE IF NOT EXISTS _migrations (name TEXT PRIMARY KEY, applied_at TIMESTAMPTZ NOT NULL DEFAULT now())",
        );
        const applied = (await client.query("SELECT name FROM _migrations")).rows.map(
          (r: { name: string }) => r.name,
        );
        for (const { name, path } of pendingRuntimeMigrations(Object.keys(files), applied)) {
          await client.query(files[path]);
          await client.query("INSERT INTO _migrations (name) VALUES ($1)", [name]);
          console.log(`[migrate:runtime] applied ${name}`);
        }
        await client.query("COMMIT");
      } catch (err) {
        await client.query("ROLLBACK").catch(() => undefined);
        throw err;
      }
    } finally {
      await client.end().catch(() => undefined);
    }
  })().catch((err) => {
    console.error("[migrate:runtime] failed, will retry:", err?.message || err);
    globalRef.__workersMigratePromise__ = undefined;
    globalRef.__workersMigrateRetryAt__ = Date.now() + 60_000;
  });
  globalRef.__workersMigratePromise__ = pass;
  return pass;
}

/**
 * Workers: one short-lived pg client per query. A socket opened while serving
 * one request cannot be used by another request in workerd ("Cannot perform
 * I/O on behalf of a different request"), so a process-wide Pool is unsafe
 * there. Hyperdrive keeps the real connection pool at the edge, which makes a
 * connect-per-query cheap.
 */
function createWorkersSql(): Promise<Sql> {
  globalRef.__pgSqlPromise__ ??= (async () => {
    const { Client, types } = await import("pg");
    const typeParsers = {
      getTypeParser: ((oid: number, format?: "text" | "binary") => {
        if (oid === OID_INT8) return Number;
        if (oid === OID_DATE || oid === OID_INTERVAL) return identity;
        return types.getTypeParser(oid, format as "text");
      }) as typeof types.getTypeParser,
    };
    return toSql(async <T>(text: string, params: unknown[]) => {
      await ensureWorkersMigrations(Client);
      const client = new Client({ connectionString: resolveDatabaseUrl(), types: typeParsers });
      await client.connect();
      try {
        const res = await client.query(text, params);
        return res.rows as T[];
      } finally {
        await client.end().catch(() => undefined);
      }
    });
  })().catch((err) => {
    globalRef.__pgSqlPromise__ = undefined;
    throw err;
  });
  return globalRef.__pgSqlPromise__;
}

function createNeonSql(): Promise<Sql> {
  if (isWorkersRuntime()) return createWorkersSql();
  globalRef.__pgSqlPromise__ ??= (async () => {
    // Regular Postgres driver: node-postgres (`pg`) — works directly with Neon's
    // pooled endpoint. One pool per process; warm serverless instances reuse it.
    const { Pool, types } = await import("pg");
    types.setTypeParser(OID_INT8, Number);
    types.setTypeParser(OID_DATE, identity);
    types.setTypeParser(OID_INTERVAL, identity);
    const pool = new Pool({ connectionString: resolveDatabaseUrl() });
    return toSql(async <T>(text: string, params: unknown[]) => {
      const res = await pool.query(text, params);
      return res.rows as T[];
    });
  })().catch((err) => {
    globalRef.__pgSqlPromise__ = undefined;
    throw err;
  });
  return globalRef.__pgSqlPromise__;
}

async function createPgliteSql(): Promise<Sql> {
  // Embedded Postgres, imported on demand so it never loads on the Neon path.
  // One in-memory instance per process, shared across HMR module instances, so
  // data survives source edits (it resets on dev-server restart).
  globalRef.__pgliteInstance__ ??= (async () => {
    const { PGlite } = await import("@electric-sql/pglite");
    const pg = new PGlite({
      parsers: {
        [OID_INT8]: Number,
        [OID_DATE]: identity,
        [OID_INTERVAL]: identity,
      },
    });
    await pg.waitReady;
    await pg.exec(
      "create table if not exists _migrations (name text primary key, applied_at timestamptz not null default now())",
    );
    return pg;
  })().catch((err) => {
    globalRef.__pgliteInstance__ = undefined;
    throw err;
  });
  const pg = await globalRef.__pgliteInstance__;

  // Schema is migrations/*.sql, including phone sign-in codes.
  // SQL is inlined by the bundler via import.meta.glob (no runtime fs); applied
  // files are tracked in _migrations. The glob does not descend, so the opt-in
  // auth schema under migrations/auth/ stays out. Runs once per module instance
  // — so an HMR reload after adding a migration file applies it live — with
  // passes serialized on a global chain so concurrent callers never
  // double-apply.
  const migrate = async (): Promise<void> => {
    const migrations = migrationFiles();
    const doneRows = await pg.query<{ name: string }>(
      "select name from _migrations",
    );
    const done = doneRows.rows.map((r) => r.name);
    for (const { name, path } of pendingMigrations(Object.keys(migrations), done)) {
      // Apply + record atomically (parity with scripts/migrate.mjs) so a failed
      // statement can't leave a file half-applied but untracked.
      await pg.transaction(async (tx) => {
        await tx.exec(migrations[path]);
        await tx.query("insert into _migrations (name) values ($1)", [name]);
      });
    }
    // Dev-only sample rows. Never part of migrations/*.sql, so production
    // `scripts/migrate.mjs` cannot apply them. Tracked separately.
    const seeds = import.meta.glob("/migrations/dev/*.sql", {
      query: "?raw",
      import: "default",
      eager: true,
    }) as Record<string, string>;
    const seeded = new Set(done);
    const again = await pg.query<{ name: string }>("select name from _migrations");
    for (const row of again.rows) seeded.add(row.name);
    for (const [path, sqlText] of Object.entries(seeds).sort(([a], [b]) => a.localeCompare(b))) {
      const name = `dev:${path.split("/").pop()}`;
      if (seeded.has(name)) continue;
      await pg.transaction(async (tx) => {
        await tx.exec(sqlText);
        await tx.query("insert into _migrations (name) values ($1)", [name]);
      });
    }
  };
  const pass = (globalRef.__pgliteMigrateChain__ ?? Promise.resolve())
    .catch(() => undefined) // an earlier failed pass must not wedge the chain
    .then(migrate);
  globalRef.__pgliteMigrateChain__ = pass;
  await pass;

  return toSql(async <T>(text: string, params: unknown[]) => {
    const result = await pg.query<T>(text, params);
    return result.rows;
  });
}

let sqlPromise: Promise<Sql> | null = null;

async function createSql(): Promise<Sql> {
  if (typeof window !== "undefined") {
    throw new Error(
      "@/lib/db is server-only — call getSql() from a createServerFn handler " +
        "or a server route loader, never from client code.",
    );
  }
  const source = dbSource();
  if (source === "pglite" && isWorkersRuntime()) {
    // PGLite needs its WASM + data files from the filesystem; neither exists in
    // a Worker, and an in-memory DB would not persist anyway.
    throw new Error(
      "Database not configured: bind a Hyperdrive config as HYPERDRIVE (or set the " +
        "DATABASE_URL secret) for the rega-cargo Worker — see DEPLOY.md.",
    );
  }
  return source === "neon" ? createNeonSql() : createPgliteSql();
}

/**
 * Get the shared, **server-only** SQL client. Neon when `DATABASE_URL` is set,
 * otherwise the local PGLite fallback. Memoized — safe to call per request.
 *
 * Schema comes from `migrations/*.sql`, auto-applied before the first query on
 * both backends — define tables there, never inline in server functions.
 */
export function getSql(): Promise<Sql> {
  sqlPromise ??= createSql().catch((err) => {
    sqlPromise = null; // don't memoize failures — let the next call retry
    throw err;
  });
  return sqlPromise;
}

/**
 * The shared PGLite instance (preview only), with `migrations/*.sql` applied.
 * Lets Better Auth persist to the SAME embedded DB as app data in preview (via a
 * Kysely dialect). Throws when `DATABASE_URL` is set (that path uses Neon).
 */
export async function getPglite(): Promise<import("@electric-sql/pglite").PGlite> {
  if (dbSource() !== "pglite") {
    throw new Error("getPglite() is only available on the PGLite fallback (no DATABASE_URL)");
  }
  await getSql();
  const pg = await globalRef.__pgliteInstance__;
  if (!pg) throw new Error("PGLite instance failed to initialize");
  return pg;
}

/**
 * Finish DB bootstrap before the server handles traffic.
 *
 * - **PGLite** (preview / no `DATABASE_URL`): open the in-memory DB and apply
 *   `migrations/*.sql`. Idempotent — concurrent callers share one promise.
 * - **Neon**: no-op (pool is created lazily on first query).
 *
 * Vite `configureServer` awaits this at dev startup; production imports of this
 * module kick it off immediately (see bottom of file).
 */
export function ensureDbReady(): Promise<void> {
  // Runtime check first: on Workers this runs at module load (via auth/server.ts).
  if (isWorkersRuntime() || dbSource() !== "pglite") return Promise.resolve();
  return getSql().then(() => undefined);
}

// Server-only eager start: kick PGLite bootstrap as soon as this module loads in
// Node. Client bundles never hit this path (`getSql` throws in the browser).
const globalBoot = globalThis as typeof globalThis & {
  __pgBootstrapPromise__?: Promise<void>;
};
if (typeof window === "undefined" && !isWorkersRuntime() && dbSource() === "pglite") {
  globalBoot.__pgBootstrapPromise__ ??= ensureDbReady().catch((err) => {
    globalBoot.__pgBootstrapPromise__ = undefined;
    console.error("[db] PGLite bootstrap failed:", err);
    throw err;
  });
}
