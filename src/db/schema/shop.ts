import { sql } from "drizzle-orm";
import {
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

export interface ProductImage {
  url: string;
  alt: string | null;
  width: number | null;
  height: number | null;
}

export interface ProductVariant {
  /** Numeric Shopify id, the form cart links and order webhooks use. */
  id: string;
  title: string;
  priceCents: number;
  available: boolean;
}

/**
 * A read-only copy of the Shopify catalog. Shopify stays the source of truth:
 * nothing here is edited by hand, and checkout always re-prices there.
 */
export const products = pgTable(
  "products",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    shopifyProductId: text("shopify_product_id").notNull().unique(),
    handle: text("handle").notNull(),
    title: text("title").notNull(),
    titleEs: text("title_es"),
    description: text("description").notNull().default(""),
    descriptionEs: text("description_es"),
    productType: text("product_type"),
    vendor: text("vendor"),
    images: jsonb("images")
      .$type<ProductImage[]>()
      .notNull()
      .default(sql`'[]'::jsonb`),
    variants: jsonb("variants")
      .$type<ProductVariant[]>()
      .notNull()
      .default(sql`'[]'::jsonb`),
    /** Lowest variant price, for lists and sorting. */
    priceCents: integer("price_cents").notNull(),
    currency: text("currency").notNull().default("USD"),
    available: boolean("available").notNull().default(true),
    collections: jsonb("collections")
      .$type<string[]>()
      .notNull()
      .default(sql`'[]'::jsonb`),
    /** Sponsorships this product suits, from `padrinos-<key>` collections. */
    sponsorshipKeys: jsonb("sponsorship_keys")
      .$type<string[]>()
      .notNull()
      .default(sql`'[]'::jsonb`),
    /** False once a full sync no longer finds it. Kept for past registries. */
    active: boolean("active").notNull().default(true),
    syncedAt: timestamp("synced_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index("products_handle_idx").on(t.handle),
    index("products_active_idx").on(t.active, t.available),
  ],
);

export const productCollections = pgTable("product_collections", {
  handle: text("handle").primaryKey(),
  title: text("title").notNull(),
  titleEs: text("title_es"),
  description: text("description").notNull().default(""),
  descriptionEs: text("description_es"),
  imageUrl: text("image_url"),
  sortOrder: integer("sort_order").notNull().default(0),
  syncedAt: timestamp("synced_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});
