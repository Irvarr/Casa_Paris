import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";

import type * as schema from "@/db/schema";

/**
 * Driver-agnostic handle. Production uses neon-http; tests use PGlite, so
 * seeders and queries must not depend on a specific driver.
 */
export type Db = PgDatabase<PgQueryResultHKT, typeof schema>;

export interface Seeder {
  name: string;
  /** Must be safe to re-run against an existing database. */
  run(db: Db): Promise<void>;
}
