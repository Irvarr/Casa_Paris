import { config } from "dotenv";

/**
 * Loads env for plain Node scripts (drizzle-kit, the seed runner).
 *
 * Next.js reads `.env.local` automatically; standalone scripts do not, and
 * `dotenv/config` alone only reads `.env`. Matching Next's precedence here
 * keeps one set of local credentials working for both.
 */
config({ path: [".env.local", ".env"], quiet: true });
