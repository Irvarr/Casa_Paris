import "../load-env";

import { getDb } from "@/db";
import { articleSeeder } from "./articles";
import { checklistSeeder } from "./checklists";
import { quizSeeder } from "./quizzes";
import { roleSeeder } from "./roles";
import type { Seeder } from "./types";

/**
 * Seed runner.
 *
 * Every seeder must be idempotent — `npm run db:seed` is expected to be safe to
 * re-run against an existing database.
 */
const seeders: Seeder[] = [quizSeeder, roleSeeder, checklistSeeder, articleSeeder];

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
