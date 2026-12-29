import { and, eq, lt, notInArray, sql } from "drizzle-orm";
import { z } from "zod";

import {
  productCollections,
  products,
  type ProductImage,
  type ProductVariant,
} from "@/db/schema";
import type { Db } from "@/db/seed/types";

const API_VERSION = "2026-10";

/**
 * Small pages on purpose: without a token Shopify caps each query's complexity
 * at 1,000, and these nested lists use most of it.
 */
const PAGE_SIZE = 15;

const PRODUCTS_QUERY = `query Catalog($first: Int!, $after: String, $language: LanguageCode!) @inContext(language: $language) {
  products(first: $first, after: $after, sortKey: ID) {
    pageInfo { hasNextPage endCursor }
    nodes {
      id handle title description productType vendor availableForSale
      images(first: 6) { nodes { url altText width height } }
      collections(first: 10) { nodes { handle } }
      variants(first: 30) { nodes { id title availableForSale price { amount currencyCode } } }
    }
  }
}`;

const COLLECTIONS_QUERY = `query Collections($first: Int!, $after: String, $language: LanguageCode!) @inContext(language: $language) {
  collections(first: $first, after: $after, sortKey: TITLE) {
    pageInfo { hasNextPage endCursor }
    nodes { handle title description image { url } }
  }
}`;

const nodes = <T extends z.ZodType>(item: T) => z.object({ nodes: z.array(item) });
const pageInfo = z.object({
  hasNextPage: z.boolean(),
  endCursor: z.string().nullable(),
});

const productNode = z.object({
  id: z.string(),
  handle: z.string(),
  title: z.string(),
  description: z.string(),
  productType: z.string().nullish(),
  vendor: z.string().nullish(),
  availableForSale: z.boolean(),
  images: nodes(
    z.object({
      url: z.string(),
      altText: z.string().nullable(),
      width: z.number().nullable(),
      height: z.number().nullable(),
    }),
  ),
  collections: nodes(z.object({ handle: z.string() })),
  variants: nodes(
    z.object({
      id: z.string(),
      title: z.string(),
      availableForSale: z.boolean(),
      price: z.object({ amount: z.string(), currencyCode: z.string() }),
    }),
  ),
});

const collectionNode = z.object({
  handle: z.string(),
  title: z.string(),
  description: z.string(),
  image: z.object({ url: z.string() }).nullable(),
});

const productsPage = z.object({
  products: z.object({ pageInfo, nodes: z.array(productNode) }),
});
const collectionsPage = z.object({
  collections: z.object({ pageInfo, nodes: z.array(collectionNode) }),
});

type ProductNode = z.infer<typeof productNode>;
type CollectionNode = z.infer<typeof collectionNode>;
type Language = "EN" | "ES";

export interface StorefrontConfig {
  domain: string;
  token?: string;
  fetch?: typeof fetch;
}

async function storefront<T extends z.ZodType>(
  config: StorefrontConfig,
  query: string,
  variables: Record<string, unknown>,
  schema: T,
): Promise<z.infer<T>> {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (config.token) {
    // Private tokens carry a prefix and use a different header.
    const name = config.token.startsWith("shpat_")
      ? "Shopify-Storefront-Private-Token"
      : "X-Shopify-Storefront-Access-Token";
    headers[name] = config.token;
  }

  const response = await (config.fetch ?? fetch)(
    `https://${config.domain}/api/${API_VERSION}/graphql.json`,
    {
      method: "POST",
      headers,
      body: JSON.stringify({ query, variables }),
      signal: AbortSignal.timeout(20_000),
    },
  );
  if (!response.ok) throw new Error(`Shopify answered ${response.status}`);

  const body = (await response.json()) as {
    data?: unknown;
    errors?: { message: string }[];
  };
  if (body.errors?.length) {
    throw new Error(`Shopify: ${body.errors.map((e) => e.message).join("; ")}`);
  }
  return schema.parse(body.data);
}

async function readProducts(config: StorefrontConfig, language: Language) {
  const all: ProductNode[] = [];
  let after: string | null = null;
  do {
    const page: z.infer<typeof productsPage> = await storefront(
      config,
      PRODUCTS_QUERY,
      { first: PAGE_SIZE, after, language },
      productsPage,
    );
    all.push(...page.products.nodes);
    after = page.products.pageInfo.hasNextPage
      ? page.products.pageInfo.endCursor
      : null;
  } while (after);
  return all;
}

async function readCollections(config: StorefrontConfig, language: Language) {
  const all: CollectionNode[] = [];
  let after: string | null = null;
  do {
    const page: z.infer<typeof collectionsPage> = await storefront(
      config,
      COLLECTIONS_QUERY,
      { first: 50, after, language },
      collectionsPage,
    );
    all.push(...page.collections.nodes);
    after = page.collections.pageInfo.hasNextPage
      ? page.collections.pageInfo.endCursor
      : null;
  } while (after);
  return all;
}

/** "gid://shopify/ProductVariant/123" to "123". */
function numericId(gid: string): string {
  return gid.split("/").pop()?.split("?")[0] ?? gid;
}

const SPONSOR_COLLECTION = /^padrinos-(.+)$/;

/** Shopify returns the default language when a translation doesn't exist. */
function translated(value: string | undefined, original: string): string | null {
  return value && value !== original ? value : null;
}

function toRow(node: ProductNode, spanish: ProductNode | undefined, now: Date) {
  const variants: ProductVariant[] = node.variants.nodes.map((variant) => ({
    id: numericId(variant.id),
    title: variant.title === "Default Title" ? "" : variant.title,
    priceCents: Math.round(Number(variant.price.amount) * 100),
    available: variant.availableForSale,
  }));
  const images: ProductImage[] = node.images.nodes.map((image) => ({
    url: image.url,
    alt: image.altText,
    width: image.width,
    height: image.height,
  }));
  const collections = node.collections.nodes.map((c) => c.handle);

  return {
    shopifyProductId: numericId(node.id),
    handle: node.handle,
    title: node.title,
    titleEs: translated(spanish?.title, node.title),
    description: node.description,
    descriptionEs: translated(spanish?.description, node.description),
    productType: node.productType || null,
    vendor: node.vendor || null,
    images,
    variants,
    priceCents: Math.min(...variants.map((v) => v.priceCents)),
    currency: node.variants.nodes[0]?.price.currencyCode ?? "USD",
    available: node.availableForSale,
    collections,
    sponsorshipKeys: collections.flatMap((handle) => {
      const key = handle.match(SPONSOR_COLLECTION)?.[1];
      return key ? [key.replace(/-/g, "_")] : [];
    }),
    active: true,
    syncedAt: now,
  };
}

export interface SyncResult {
  products: number;
  collections: number;
  removed: number;
}

/**
 * Copies the whole catalog. Reads everything before writing anything, so a
 * failure halfway through leaves the previous copy in place.
 */
export async function syncCatalog(
  db: Db,
  config: StorefrontConfig,
): Promise<SyncResult> {
  const [english, spanish, collections, collectionsEs] = await Promise.all([
    readProducts(config, "EN"),
    readProducts(config, "ES"),
    readCollections(config, "EN"),
    readCollections(config, "ES"),
  ]);

  const now = new Date();
  const spanishById = new Map(spanish.map((node) => [node.id, node]));
  const rows = english
    .filter((node) => node.variants.nodes.length > 0)
    .map((node) => toRow(node, spanishById.get(node.id), now));

  for (let i = 0; i < rows.length; i += 50) {
    await db
      .insert(products)
      .values(rows.slice(i, i + 50))
      .onConflictDoUpdate({
        target: products.shopifyProductId,
        set: {
          handle: sql`excluded.handle`,
          title: sql`excluded.title`,
          titleEs: sql`excluded.title_es`,
          description: sql`excluded.description`,
          descriptionEs: sql`excluded.description_es`,
          productType: sql`excluded.product_type`,
          vendor: sql`excluded.vendor`,
          images: sql`excluded.images`,
          variants: sql`excluded.variants`,
          priceCents: sql`excluded.price_cents`,
          currency: sql`excluded.currency`,
          available: sql`excluded.available`,
          collections: sql`excluded.collections`,
          sponsorshipKeys: sql`excluded.sponsorship_keys`,
          active: sql`excluded.active`,
          syncedAt: sql`excluded.synced_at`,
        },
      });
  }

  const collectionsEsByHandle = new Map(collectionsEs.map((c) => [c.handle, c]));
  if (collections.length > 0) {
    await db
      .insert(productCollections)
      .values(
        collections.map((c, index) => {
          const es = collectionsEsByHandle.get(c.handle);
          return {
            handle: c.handle,
            title: c.title,
            titleEs: translated(es?.title, c.title),
            description: c.description,
            descriptionEs: translated(es?.description, c.description),
            imageUrl: c.image?.url ?? null,
            sortOrder: index,
            syncedAt: now,
          };
        }),
      )
      .onConflictDoUpdate({
        target: productCollections.handle,
        set: {
          title: sql`excluded.title`,
          titleEs: sql`excluded.title_es`,
          description: sql`excluded.description`,
          descriptionEs: sql`excluded.description_es`,
          imageUrl: sql`excluded.image_url`,
          sortOrder: sql`excluded.sort_order`,
          syncedAt: sql`excluded.synced_at`,
        },
      });
  }

  // An empty answer is far likelier to be a token or publishing mistake than a
  // store that sells nothing, so it never empties the shop.
  if (rows.length === 0) return { products: 0, collections: collections.length, removed: 0 };

  const removed = await db
    .update(products)
    .set({ active: false, available: false })
    .where(and(eq(products.active, true), lt(products.syncedAt, now)))
    .returning({ id: products.id });
  await db
    .delete(productCollections)
    .where(
      collections.length > 0
        ? notInArray(
            productCollections.handle,
            collections.map((c) => c.handle),
          )
        : undefined,
    );

  return {
    products: rows.length,
    collections: collections.length,
    removed: removed.length,
  };
}
