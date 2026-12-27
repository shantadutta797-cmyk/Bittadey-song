import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

const databaseUrl = process.env.DATABASE_URL;

/**
 * False when DATABASE_URL is not set. The app then runs in demo mode:
 * src/lib/queries.ts serves the catalog from memory (same seed data and
 * fake counters as the Postgres seed) so the site works with zero config —
 * e.g. local previews and static (GitHub Pages) builds. Set DATABASE_URL
 * in production for persistent play/like counters.
 */
export const isDatabaseConfigured = Boolean(databaseUrl);

const globalForDb = globalThis as typeof globalThis & {
  __arenaNextJsPostgresqlPool?: Pool;
};

export const pool = databaseUrl
  ? (globalForDb.__arenaNextJsPostgresqlPool ??
    new Pool({
      connectionString: databaseUrl,
      // Render/serverless Postgres (Neon, Supabase, …) limits total connections
      // across instances, so make the per-process pool size configurable.
      // Defaults to node-postgres' 10 when DATABASE_POOL_MAX is not set.
      max: Number(process.env.DATABASE_POOL_MAX ?? 10) || 10,
      idleTimeoutMillis: 30_000,
      connectionTimeoutMillis: 10_000,
    }))
  : null;

// Always cache on globalThis (not only in dev): Next may bundle route
// handlers separately, and each duplicate module instance would otherwise
// create its own Pool — exhausting connections on serverless Postgres and
// breaking single-connection databases outright.
if (pool) {
  globalForDb.__arenaNextJsPostgresqlPool = pool;
}

export const db = pool ? drizzle(pool) : null;
