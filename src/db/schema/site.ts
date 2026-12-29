import { sql } from "drizzle-orm";
import { boolean, jsonb, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";

import { parties } from "./party";

/**
 * One website per event. Off until the owner publishes it and never indexed,
 * because the person being celebrated is often 14 or 15.
 */
export const eventSites = pgTable("event_sites", {
  partyId: uuid("party_id")
    .primaryKey()
    .references(() => parties.id, { onDelete: "cascade" }),
  slug: text("slug").notNull().unique(),
  isPublished: boolean("is_published").notNull().default(false),
  /**
   * Kept readable, unlike sign-in secrets: the owner has to be able to look it
   * up and tell guests. It guards a party invitation, not an account.
   */
  passcode: text("passcode"),
  theme: text("theme").notNull().default("rosa"),
  /** Validated by `src/lib/sites/schema.ts` on the way in and out. */
  content: jsonb("content").notNull().default(sql`'{}'::jsonb`),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});
