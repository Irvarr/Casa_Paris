import "../load-env";

import { getDb } from "@/db";
import { quizSeeder } from "./quizzes";
import type { Seeder } from "./types";

/**
 * Seed runner.
 *
 * Every seeder must be idempotent — `npm run db:seed` is expected to be safe to
 * re-run against an existing database. Role catalog and sponsorship categories
 * land in M3, checklist templates in M5.
 */
const seeders: Seeder[] = [quizSeeder];

async function main() {
  const db = getDb();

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
