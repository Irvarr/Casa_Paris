import { sql } from "drizzle-orm";
import {
  check,
  date,
  index,
  integer,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

import { parties } from "./party";
import { registryItems } from "./registry";

export const budgetItems = pgTable(
  "budget_items",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    partyId: uuid("party_id")
      .notNull()
      .references(() => parties.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    vendor: text("vendor"),
    estimateCents: integer("estimate_cents").notNull().default(0),
    /** Null until there's a real quote or contract. */
    actualCents: integer("actual_cents"),
    paidCents: integer("paid_cents").notNull().default(0),
    /** When the next payment is due. */
    dueDate: date("due_date"),
    /** What padrinos gave toward this item counts against its cost. */
    registryItemId: uuid("registry_item_id").references(() => registryItems.id, {
      onDelete: "set null",
    }),
    notes: text("notes"),
    sortOrder: integer("sort_order").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index("budget_items_party_id_idx").on(t.partyId, t.sortOrder),
    check(
      "budget_items_amounts_check",
      sql`${t.estimateCents} >= 0 and ${t.paidCents} >= 0 and coalesce(${t.actualCents}, 0) >= 0`,
    ),
  ],
);
