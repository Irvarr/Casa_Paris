import "./src/db/load-env";
import { defineConfig } from "drizzle-kit";

/**
 * `generate` only reads the schema, so it works offline. `migrate`, `push`, and
 * `studio` need a real connection — the placeholder below fails loudly at
 * connect time rather than silently targeting the wrong database.
 */
const url =
  process.env.DATABASE_URL ??
  "postgresql://DATABASE_URL-is-not-set@localhost:5432/unset";

export default defineConfig({
  schema: "./src/db/schema/index.ts",
  out: "./drizzle",
  dialect: "postgresql",
  dbCredentials: { url },
  strict: true,
  verbose: true,
});
