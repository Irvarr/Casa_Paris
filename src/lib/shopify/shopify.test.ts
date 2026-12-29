import { createHmac } from "node:crypto";
import { eq } from "drizzle-orm";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import {
  parties,
  products,
  registries,
  registryClaims,
  registryItems,
  users,
} from "@/db/schema";
import type { Db } from "@/db/seed/types";
import { claimItem } from "@/lib/registry/claims";
import { createTestDb } from "@/test/db";

import { syncCatalog } from "./catalog";
import { cartLink } from "./links";
import {
  handleShopifyEvent,
  isShopifySignatureValid,
  oncePerDelivery,
} from "./webhook";

let db: Db;
let close: () => Promise<void>;
beforeAll(async () => {
  ({ db, close } = await createTestDb());
});
afterAll(() => close());

function node(id: number, title: string, collections: string[] = []) {
  return {
    id: `gid://shopify/Product/${id}`,
    handle: `product-${id}`,
    title,
    description: `${title} description`,
    productType: "Tiara",
    vendor: "Test vendor",
    availableForSale: true,
    images: { nodes: [{ url: "https://cdn.shopify.com/a.jpg", altText: null, width: 800, height: 800 }] },
    collections: { nodes: collections.map((handle) => ({ handle })) },
    variants: {
      nodes: [
        {
          id: `gid://shopify/ProductVariant/${id}1`,
          title: "Default Title",
          availableForSale: true,
          price: { amount: "129.5", currencyCode: "USD" },
        },
      ],
    },
  };
}

/** Stands in for Shopify: two product pages, with Spanish for one of them. */
function fakeShopify(english: ReturnType<typeof node>[], spanish: Record<string, string> = {}) {
  const calls: { url: string; headers: Record<string, string> }[] = [];
  const fake = (async (url: string, init: RequestInit) => {
    calls.push({ url, headers: init.headers as Record<string, string> });
    const { query, variables } = JSON.parse(String(init.body));
    if (query.includes("collections(first: $first")) {
      return Response.json({
        data: {
          collections: {
            pageInfo: { hasNextPage: false, endCursor: null },
            nodes: [
              { handle: "tiaras", title: "Tiaras", description: "", image: null },
            ],
          },
        },
      });
    }
    const start = Number(variables.after ?? 0);
    const page = english.slice(start, start + 1).map((n) =>
      variables.language === "ES" && spanish[n.id]
        ? { ...n, title: spanish[n.id] }
        : n,
    );
    const next = start + 1;
    return Response.json({
      data: {
        products: {
          pageInfo: { hasNextPage: next < english.length, endCursor: String(next) },
          nodes: page,
        },
      },
    });
  }) as unknown as typeof fetch;
  return { fake, calls };
}

describe("syncCatalog", () => {
  it("copies every page, Spanish titles and padrino collections", async () => {
    const first = node(1, "Pearl tiara", ["tiaras", "padrinos-ultima-muneca"]);
    const { fake, calls } = fakeShopify([first, node(2, "Satin pillow")], {
      [first.id]: "Tiara de perlas",
    });
    const result = await syncCatalog(db, {
      domain: "test.myshopify.com",
      token: "shpat_x",
      fetch: fake,
    });

    expect(result).toEqual({ products: 2, collections: 1, removed: 0 });
    const rows = await db.select().from(products);
    expect(rows.find((r) => r.shopifyProductId === "1")).toMatchObject({
      titleEs: "Tiara de perlas",
      priceCents: 12950,
      sponsorshipKeys: ["ultima_muneca"],
      variants: [{ id: "11", title: "", priceCents: 12950, available: true }],
    });
    expect(rows.find((r) => r.shopifyProductId === "2")?.titleEs).toBeNull();
    expect(calls[0].headers["Shopify-Storefront-Private-Token"]).toBe("shpat_x");
  });

  it("retires products that disappear, but never empties the shop", async () => {
    await new Promise((resolve) => setTimeout(resolve, 5));
    const one = fakeShopify([node(1, "Pearl tiara")]);
    expect(await syncCatalog(db, { domain: "x", fetch: one.fake })).toMatchObject({
      products: 1,
      removed: 1,
    });

    const none = fakeShopify([]);
    expect(await syncCatalog(db, { domain: "x", fetch: none.fake })).toMatchObject({
      products: 0,
      removed: 0,
    });
    const active = await db.select().from(products).where(eq(products.active, true));
    expect(active).toHaveLength(1);
  });

  it("changes nothing when Shopify returns an error", async () => {
    const broken = (async () =>
      Response.json({ errors: [{ message: "nope" }] })) as unknown as typeof fetch;
    await expect(syncCatalog(db, { domain: "x", fetch: broken })).rejects.toThrow("nope");
    expect(await db.select().from(products)).toHaveLength(2);
  });
});

describe("cartLink", () => {
  it("carries the claim through checkout", () => {
    const url = new URL(
      cartLink({
        domain: "test.myshopify.com",
        lines: [{ variantId: "11", quantity: 2 }],
        claimToken: "abc",
        locale: "es",
      }),
    );
    expect(url.pathname).toBe("/cart/11:2");
    expect(url.searchParams.get("attributes[casa_claim]")).toBe("abc");
    expect(url.searchParams.get("locale")).toBe("es");
  });
});

describe("signature", () => {
  const sign = (secret: string, body: string) =>
    createHmac("sha256", secret).update(body).digest("base64");

  it("accepts only the exact body signed with our secret", () => {
    const body = '{"id":1,"name":"María"}';
    expect(isShopifySignatureValid("s", body, sign("s", body))).toBe(true);
    expect(isShopifySignatureValid("s", body + " ", sign("s", body))).toBe(false);
    expect(isShopifySignatureValid("s", body, sign("other", body))).toBe(false);
    expect(isShopifySignatureValid("s", body, null)).toBe(false);
    expect(isShopifySignatureValid("s", body, "")).toBe(false);
  });
});

describe("order webhooks", () => {
  let token: string;
  let itemId: string;

  const order = (variantId: number, extra = {}) => ({
    id: 9001,
    name: "#1001",
    note_attributes: [{ name: "casa_claim", value: token }],
    line_items: [{ variant_id: variantId, quantity: 1, price: "129.50" }],
    ...extra,
  });
  const readClaim = async () =>
    (await db.select().from(registryClaims).where(eq(registryClaims.claimToken, token)))[0];
  const readItem = async () =>
    (await db.select().from(registryItems).where(eq(registryItems.id, itemId)))[0];

  beforeAll(async () => {
    const [user] = await db.insert(users).values({ email: "o@example.com" }).returning();
    const [party] = await db
      .insert(parties)
      .values({
        ownerUserId: user.id,
        eventType: "quinceanera",
        name: "XV",
        slug: "xv",
        inviteToken: "i",
      })
      .returning();
    await db.insert(registries).values({ partyId: party.id, token: "t" });
    const [product] = await db
      .select()
      .from(products)
      .where(eq(products.shopifyProductId, "1"));
    const [item] = await db
      .insert(registryItems)
      .values({
        partyId: party.id,
        kind: "product",
        title: "Tiara",
        productId: product.id,
        shopifyVariantId: "11",
      })
      .returning();
    itemId = item.id;
    const claim = await claimItem(db, {
      itemId,
      partyId: party.id,
      quantity: 1,
      sponsorName: "Elena",
      locale: "es",
    });
    token = claim!.claimToken;
  });

  it("ignores ordinary orders and orders that don't contain the gift", async () => {
    expect(
      await handleShopifyEvent(db, "orders/paid", { id: 1, line_items: [] }),
    ).toEqual({ kind: "ignored" });
    expect(await handleShopifyEvent(db, "orders/paid", order(999))).toEqual({
      kind: "ignored",
    });
    expect((await readClaim()).status).toBe("reserved");
  });

  it("marks the gift paid once, even when Shopify delivers twice", async () => {
    const deliver = () =>
      oncePerDelivery(db, { id: "wh_1", topic: "orders/paid" }, () =>
        handleShopifyEvent(db, "orders/paid", order(11)),
      );
    expect(await deliver()).toMatchObject({ kind: "purchased" });
    expect(await deliver()).toBe("duplicate");
    expect(await readClaim()).toMatchObject({
      status: "purchased",
      amountCents: 12950,
      shopifyOrderId: "9001",
      shopifyOrderName: "#1001",
    });
  });

  it("retries a delivery that failed the first time", async () => {
    const event = { id: "wh_2", topic: "orders/paid" };
    await expect(
      oncePerDelivery(db, event, async () => {
        throw new Error("database blip");
      }),
    ).rejects.toThrow();
    expect(await oncePerDelivery(db, event, async () => ({ kind: "ignored" }))).toEqual({
      kind: "ignored",
    });
  });

  it("reopens the item on a refund of that gift only", async () => {
    const refund = (variant: number) => ({
      id: 5,
      order_id: 9001,
      refund_line_items: [{ quantity: 1, line_item: { variant_id: variant } }],
    });
    expect(await handleShopifyEvent(db, "refunds/create", refund(999))).toEqual({
      kind: "ignored",
    });
    expect((await readItem()).claimedQuantity).toBe(1);

    expect(await handleShopifyEvent(db, "refunds/create", refund(11))).toMatchObject({
      kind: "released",
    });
    expect((await readItem()).claimedQuantity).toBe(0);
    expect((await readClaim()).status).toBe("released");
  });
});
