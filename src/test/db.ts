import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";

import * as schema from "@/db/schema";
import type { Db } from "@/db/seed/types";

const MIGRATIONS_DIR = path.join(process.cwd(), "drizzle");

/**
 * An in-process Postgres with the committed migrations applied.
 *
 * Deliberately runs the real `drizzle/*.sql` files rather than a
 * schema-push, so these tests also prove the migrations themselves apply
 * cleanly and that constraints (like the published-quiz check) reach the
 * database.
 */
export async function createTestDb(): Promise<{ db: Db; close: () => Promise<void> }> {
  const client = await PGlite.create();
  const db = drizzle(client, { schema }) as unknown as Db;

  const files = (await readdir(MIGRATIONS_DIR))
    .filter((file) => file.endsWith(".sql"))
    .sort();

  for (const file of files) {
    const sql = await readFile(path.join(MIGRATIONS_DIR, file), "utf8");
    for (const statement of sql.split("--> statement-breakpoint")) {
      const trimmed = statement.trim();
      if (trimmed) await client.exec(trimmed);
    }
  }

  return { db, close: () => client.close() };
}
