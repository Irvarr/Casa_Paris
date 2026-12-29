import {
  boolean,
  date,
  index,
  integer,
  pgTable,
  text,
  timestamp,
  unique,
  uuid,
} from "drizzle-orm/pg-core";

import { users } from "./auth";
import { eventTypeEnum, localeEnum, roleCategoryEnum } from "./enums";

export const parties = pgTable(
  "parties",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    ownerUserId: uuid("owner_user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    eventType: eventTypeEnum("event_type").notNull(),
    name: text("name").notNull(),
    eventDate: date("event_date"),
    eventLocation: text("event_location"),
    /** Public, human-readable identifier for `/p/[slug]`. */
    slug: text("slug").notNull().unique(),
    /** Unguessable token for the generic "anyone with the link" RSVP flow. */
    inviteToken: text("invite_token").notNull().unique(),
    notes: text("notes"),
    /** The most the family wants to spend. Null until they set it. */
    budgetCents: integer("budget_cents"),
    /** Language guests and sponsors see, independent of the owner's own. */
    locale: localeEnum("locale").notNull().default("en"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    /** Soft delete — a party carries guest replies we should not hard-drop. */
    deletedAt: timestamp("deleted_at", { withTimezone: true }),
  },
  (t) => [index("parties_owner_user_id_idx").on(t.ownerUserId)],
);

/**
 * Seeded catalog of court roles per event type. Seeded rather than hardcoded so
 * new roles are data, not a deploy.
 */
export const roleCatalog = pgTable(
  "role_catalog",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    eventType: eventTypeEnum("event_type").notNull(),
    /** Stable machine key, e.g. "maid_of_honor", "chambelan", "padrino". */
    key: text("key").notNull(),
    label: text("label").notNull(),
    labelEs: text("label_es"),
    category: roleCategoryEnum("category").notNull(),
    /**
     * True for padrinos/madrinas: the role is qualified by a sponsorship
     * category rather than duplicated once per category.
     */
    supportsSponsorship: boolean("supports_sponsorship")
      .notNull()
      .default(false),
    /** False for singular roles like maid of honor. */
    allowsMultiple: boolean("allows_multiple").notNull().default(true),
    sortOrder: integer("sort_order").notNull().default(0),
  },
  (t) => [unique("role_catalog_event_type_key_key").on(t.eventType, t.key)],
);

/**
 * Sponsorship categories (cake, flowers, tiara, last doll, …) as a separate
 * dimension. Adding one is a seed row, not a schema change.
 */
export const sponsorshipCategories = pgTable(
  "sponsorship_categories",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    eventType: eventTypeEnum("event_type").notNull(),
    key: text("key").notNull(),
    label: text("label").notNull(),
    labelEs: text("label_es"),
    sortOrder: integer("sort_order").notNull().default(0),
  },
  (t) => [
    unique("sponsorship_categories_event_type_key_key").on(t.eventType, t.key),
  ],
);

export const courtMembers = pgTable(
  "court_members",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    partyId: uuid("party_id")
      .notNull()
      .references(() => parties.id, { onDelete: "cascade" }),
    fullName: text("full_name").notNull(),
    email: text("email"),
    phone: text("phone"),
    /**
     * Soft reference to `roleCatalog.key` (not a FK), so `"custom"` plus
     * `customRoleLabel` supports roles that aren't catalogued.
     */
    roleKey: text("role_key").notNull(),
    customRoleLabel: text("custom_role_label"),
    /** Soft reference to `sponsorshipCategories.key`; null for non-sponsors. */
    sponsorshipCategoryKey: text("sponsorship_category_key"),
    notes: text("notes"),
    sortOrder: integer("sort_order").notNull().default(0),
    /** Unused in M1–M5. Seam for giving court members logins later. */
    userId: uuid("user_id").references(() => users.id, { onDelete: "set null" }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [index("court_members_party_id_idx").on(t.partyId)],
);
