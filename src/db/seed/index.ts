import "dotenv/config";

import { getDb } from "@/db";

/**
 * Seed runner.
 *
 * Every seeder must be idempotent — `npm run db:seed` is expected to be safe to
 * re-run against an existing database. Seeders are added per milestone:
 * quizzes (M2), role catalog and sponsorship categories (M3), checklist
 * templates (M5).
 */

export interface Seeder {
  name: string;
  run(db: ReturnType<typeof getDb>): Promise<void>;
}

const seeders: Seeder[] = [];

async function main() {
  const db = getDb();

  if (seeders.length === 0) {
    console.log("No seeders registered yet.");
    return;
  }

  for (const seeder of seeders) {
    process.stdout.write(`Seeding ${seeder.name}... `);
    await seeder.run(db);
    console.log("done");
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exit(1);
  });
