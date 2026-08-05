import { neon } from "@neondatabase/serverless";
import { drizzle as drizzleNeon } from "drizzle-orm/neon-http";
import { drizzle as drizzlePg } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

import type { Db } from "./seed/types";
import * as schema from "./schema";

let cached: Db | null = null;

/**
 * Whether a database is reachable in this environment.
 *
 * Used by public read paths so a build without `DATABASE_URL` (CI, a fresh
 * clone) produces empty pages instead of failing. When the variable *is* set,
 * query errors still propagate — an unconfigured build and a broken database
 * are different problems and must not look alike.
 */
export function isDatabaseConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL);
}

/**
 * Neon's serverless driver speaks HTTP to Neon's endpoint, not the Postgres
 * wire protocol — so it only works against Neon. Supabase and a local Postgres
 * need the TCP driver. Picking by hostname means one `DATABASE_URL` works
 * everywhere without a second env var to keep in sync.
 */
function isNeonUrl(url: string): boolean {
  try {
    return /(^|\.)neon\.(tech|build)$/.test(new URL(url).hostname);
  } catch {
    return false;
  }
}

/**
 * Lazily constructed so that importing schema or types during `next build`
 * doesn't require DATABASE_URL to be present.
 */
export function getDb(): Db {
  if (cached) return cached;

  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error(
      "DATABASE_URL is not set. Copy .env.example to .env.local and point it at your Neon database.",
    );
  }

  cached = isNeonUrl(url)
    ? (drizzleNeon(neon(url), { schema }) as unknown as Db)
    : (drizzlePg(new Pool({ connectionString: url }), {
        schema,
      }) as unknown as Db);

  return cached;
}

export { schema };
export * from "./schema";
