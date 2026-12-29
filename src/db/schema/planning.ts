import { jsonb, pgTable, text, timestamp } from "drizzle-orm/pg-core";

/**
 * Work someone did in a free tool before signing up. It's kept on the server
 * because the sign-in link often opens in a different app or phone than the one
 * they started on.
 */
export const planningDrafts = pgTable("planning_drafts", {
  tokenHash: text("token_hash").primaryKey(),
  content: jsonb("content").notNull(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});
