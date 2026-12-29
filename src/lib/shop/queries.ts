import { and, asc, desc, eq, inArray, sql } from "drizzle-orm";

import { getDb, isDatabaseConfigured } from "@/db";
import { productCollections, products } from "@/db/schema";
import type { Db } from "@/db/seed/types";
import type { Locale } from "@/i18n/config";

type Row = typeof products.$inferSelect;

export interface ProductCard {
  id: string;
  handle: string;
  title: string;
  image: string | null;
  imageAlt: string;
  priceCents: number;
  currency: string;
  available: boolean;
  /** Variants differ in price, so the price shown is "from". */
  hasPriceRange: boolean;
  variants: Row["variants"];
  sponsorshipKeys: string[];
}

export interface ProductDetail extends ProductCard {
  description: string;
  images: Row["images"];
  vendor: string | null;
  productType: string | null;
  collections: string[];
  syncedAt: Date;
}

export function toProductDetail(row: Row, locale: Locale): ProductDetail {
  const title = (locale === "es" && row.titleEs) || row.title;
  return {
    id: row.id,
    handle: row.handle,
    title,
    description: (locale === "es" && row.descriptionEs) || row.description,
    image: row.images[0]?.url ?? null,
    imageAlt: row.images[0]?.alt || title,
    images: row.images,
    priceCents: row.priceCents,
    currency: row.currency,
    available: row.available,
    hasPriceRange: row.variants.some((v) => v.priceCents !== row.priceCents),
    variants: row.variants,
    sponsorshipKeys: row.sponsorshipKeys,
    vendor: row.vendor,
    productType: row.productType,
    collections: row.collections,
    syncedAt: row.syncedAt,
  };
}

interface ProductFilter {
  collection?: string;
  sponsorshipKeys?: string[];
  limit?: number;
}

/** Products on sale, in-stock first. Empty until a store is connected. */
export async function listProducts(
  locale: Locale,
  filter: ProductFilter = {},
  injected?: Db,
): Promise<ProductDetail[]> {
  if (!injected && !isDatabaseConfigured()) return [];
  const rows = await (injected ?? getDb())
    .select()
    .from(products)
    .where(
      and(
        eq(products.active, true),
        filter.collection
          ? sql`${products.collections} @> ${JSON.stringify([filter.collection])}::jsonb`
          : undefined,
        filter.sponsorshipKeys?.length
          ? sql`${products.sponsorshipKeys} ?| ${sql`array[${sql.join(
              filter.sponsorshipKeys.map((key) => sql`${key}`),
              sql`, `,
            )}]`}`
          : undefined,
      ),
    )
    .orderBy(desc(products.available), asc(products.title))
    .limit(filter.limit ?? 200);
  return rows.map((row) => toProductDetail(row, locale));
}

export async function getProduct(
  handle: string,
  locale: Locale,
  injected?: Db,
): Promise<ProductDetail | null> {
  if (!injected && !isDatabaseConfigured()) return null;
  const [row] = await (injected ?? getDb())
    .select()
    .from(products)
    .where(and(eq(products.handle, handle), eq(products.active, true)));
  return row ? toProductDetail(row, locale) : null;
}

export async function listCollections(locale: Locale, injected?: Db) {
  if (!injected && !isDatabaseConfigured()) return [];
  const db = injected ?? getDb();
  const [rows, active] = await Promise.all([
    db.select().from(productCollections).orderBy(asc(productCollections.sortOrder)),
    db
      .select({ collections: products.collections })
      .from(products)
      .where(eq(products.active, true)),
  ]);
  const used = new Set(active.flatMap((row) => row.collections));

  return rows
    .filter((row) => used.has(row.handle))
    .map((row) => ({
      handle: row.handle,
      title: (locale === "es" && row.titleEs) || row.title,
      description: (locale === "es" && row.descriptionEs) || row.description,
      imageUrl: row.imageUrl,
    }));
}

export async function hasProducts(injected?: Db): Promise<boolean> {
  if (!injected && !isDatabaseConfigured()) return false;
  const rows = await (injected ?? getDb())
    .select({ id: products.id })
    .from(products)
    .where(eq(products.active, true))
    .limit(1);
  return rows.length > 0;
}

export async function getProductsByHandles(
  handles: string[],
  locale: Locale,
  injected?: Db,
): Promise<ProductDetail[]> {
  if (handles.length === 0 || (!injected && !isDatabaseConfigured())) return [];
  const rows = await (injected ?? getDb())
    .select()
    .from(products)
    .where(and(inArray(products.handle, handles), eq(products.active, true)));
  return rows.map((row) => toProductDetail(row, locale));
}

export interface PricedLine {
  variantId: string;
  quantity: number;
  handle: string | null;
  title: string;
  variantTitle: string | null;
  image: string | null;
  priceCents: number;
  currency: string;
  available: boolean;
}

/** The bag's lines, in order, with today's price. Unknown ids come back sold out. */
export async function getVariants(
  lines: { variantId: string; quantity: number }[],
  locale: Locale,
  injected?: Db,
): Promise<PricedLine[]> {
  if (lines.length === 0 || (!injected && !isDatabaseConfigured())) return [];
  const rows = await (injected ?? getDb())
    .select()
    .from(products)
    .where(
      sql`exists (
        select 1 from jsonb_array_elements(${products.variants}) as variant
        where variant->>'id' in (${sql.join(
          lines.map((line) => sql`${line.variantId}`),
          sql`, `,
        )})
      )`,
    );

  return lines.map(({ variantId, quantity }) => {
    const row = rows.find((product) => product.variants.some((v) => v.id === variantId));
    const variant = row?.variants.find((v) => v.id === variantId);
    if (!row || !variant) {
      return {
        variantId,
        quantity,
        handle: null,
        title: "",
        variantTitle: null,
        image: null,
        priceCents: 0,
        currency: "USD",
        available: false,
      };
    }
    const product = toProductDetail(row, locale);
    return {
      variantId,
      quantity,
      handle: product.handle,
      title: product.title,
      variantTitle: variant.title || null,
      image: product.image,
      priceCents: variant.priceCents,
      currency: product.currency,
      available: row.active && variant.available,
    };
  });
}
