import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

import { claimStatusEnum, localeEnum, registryItemKindEnum } from "./enums";
import { courtMembers, parties } from "./party";
import { products } from "./shop";

/** One registry per event. Sponsors reach it only through its token. */
export const registries = pgTable("registries", {
  partyId: uuid("party_id")
    .primaryKey()
    .references(() => parties.id, { onDelete: "cascade" }),
  token: text("token").notNull().unique(),
  isPublished: boolean("is_published").notNull().default(false),
  message: text("message"),
  /** Shown only after someone chooses an item, since it may hold an address. */
  deliveryNote: text("delivery_note"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const registryItems = pgTable(
  "registry_items",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    partyId: uuid("party_id")
      .notNull()
      .references(() => parties.id, { onDelete: "cascade" }),
    kind: registryItemKindEnum("kind").notNull(),
    /** Soft reference to `sponsorshipCategories.key`. */
    sponsorshipKey: text("sponsorship_key"),
    title: text("title").notNull(),
    description: text("description"),
    productId: uuid("product_id").references(() => products.id, {
      onDelete: "set null",
    }),
    shopifyVariantId: text("shopify_variant_id"),
    externalUrl: text("external_url"),
    /** Per unit. For a shared in-person item, the full cost being split. */
    priceCents: integer("price_cents"),
    /** Units wanted, or how many padrinos can share an in-person item. */
    quantity: integer("quantity").notNull().default(1),
    /** Changed only together with a claim, in one statement. */
    claimedQuantity: integer("claimed_quantity").notNull().default(0),
    assignedCourtMemberId: uuid("assigned_court_member_id").references(
      () => courtMembers.id,
      { onDelete: "set null" },
    ),
    isHidden: boolean("is_hidden").notNull().default(false),
    sortOrder: integer("sort_order").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index("registry_items_party_id_idx").on(t.partyId, t.sortOrder),
    check("registry_items_quantity_check", sql`${t.quantity} between 1 and 99`),
    // The last line of defence against two padrinos buying the same tiara.
    check(
      "registry_items_claimed_check",
      sql`${t.claimedQuantity} between 0 and ${t.quantity}`,
    ),
  ],
);

export const registryClaims = pgTable(
  "registry_claims",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    itemId: uuid("item_id")
      .notNull()
      .references(() => registryItems.id, { onDelete: "cascade" }),
    partyId: uuid("party_id")
      .notNull()
      .references(() => parties.id, { onDelete: "cascade" }),
    /** The sponsor's private link, also carried through Shopify checkout. */
    claimToken: text("claim_token").notNull().unique(),
    status: claimStatusEnum("status").notNull(),
    quantity: integer("quantity").notNull().default(1),
    sponsorName: text("sponsor_name").notNull(),
    sponsorEmail: text("sponsor_email"),
    message: text("message"),
    locale: localeEnum("locale").notNull().default("en"),
    /** Only for `reserved`: an unpaid hold lapses then. */
    expiresAt: timestamp("expires_at", { withTimezone: true }),
    purchasedAt: timestamp("purchased_at", { withTimezone: true }),
    /** Copied when chosen, so a payment finds its gift even if the item changes. */
    productId: uuid("product_id").references(() => products.id, {
      onDelete: "set null",
    }),
    shopifyVariantId: text("shopify_variant_id"),
    /** What Shopify collected, less refunds. Worked out from `giftOrders`. */
    amountCents: integer("amount_cents"),
    paidUnits: integer("paid_units"),
    shopifyOrderName: text("shopify_order_name"),
    /**
     * Paid after the hold lapsed and someone else took the item. Not counted
     * in `claimedQuantity`; the owner sees it flagged.
     */
    isDuplicate: boolean("is_duplicate").notNull().default(false),
    thankedAt: timestamp("thanked_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index("registry_claims_party_id_idx").on(t.partyId, t.status),
    index("registry_claims_item_id_idx").on(t.itemId),
  ],
);

/**
 * What Shopify has told us about each order. A gift's paid state is worked out
 * from these rows rather than adjusted event by event, so events can repeat or
 * arrive in any order.
 */
export const giftOrders = pgTable(
  "gift_orders",
  {
    shopifyOrderId: text("shopify_order_id").primaryKey(),
    /** Null when a refund or cancellation arrived before the payment did. */
    claimId: uuid("claim_id").references(() => registryClaims.id, {
      onDelete: "cascade",
    }),
    name: text("name"),
    /** Units of the gift in the order, and what they cost together. */
    units: integer("units").notNull().default(0),
    amountCents: integer("amount_cents").notNull().default(0),
    /** Shopify refund id → variant id → units returned. */
    refunds: jsonb("refunds")
      .$type<Record<string, Record<string, number>>>()
      .notNull()
      .default({}),
    cancelledAt: timestamp("cancelled_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [index("gift_orders_claim_id_idx").on(t.claimId)],
);
