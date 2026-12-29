import { createHmac, timingSafeEqual } from "node:crypto";
import { and, eq } from "drizzle-orm";
import { z } from "zod";

import { products, registryClaims, registryItems, webhookEvents } from "@/db/schema";
import type { Db } from "@/db/seed/types";
import { markPurchased, releaseClaim } from "@/lib/registry/claims";

/** Shopify signs the raw body; parsing it first would change the bytes. */
export function isShopifySignatureValid(
  secret: string,
  body: string,
  header: string | null,
): boolean {
  if (!header) return false;
  const expected = createHmac("sha256", secret).update(body, "utf8").digest();
  const given = Buffer.from(header, "base64");
  return given.length === expected.length && timingSafeEqual(given, expected);
}

const id = z.union([z.string(), z.number()]).transform(String);

const lineItem = z.object({
  variant_id: id.nullish(),
  quantity: z.number(),
  price: z.string(),
});

const orderPayload = z.object({
  id,
  name: z.string().nullish(),
  note_attributes: z
    .array(z.object({ name: z.string(), value: z.string().nullable() }))
    .default([]),
  line_items: z.array(lineItem).default([]),
});

const refundPayload = z.object({
  order_id: id,
  refund_line_items: z
    .array(
      z.object({
        quantity: z.number(),
        line_item: z.object({ variant_id: id.nullish() }).nullish(),
      }),
    )
    .default([]),
});

export type WebhookOutcome =
  | { kind: "ignored" }
  | { kind: "purchased"; claimId: string }
  | { kind: "released"; claimIds: string[] };

/**
 * Runs `handle` once per delivery. A delivery that failed partway is still
 * marked unprocessed, so Shopify's retry gets another go at it.
 */
export async function oncePerDelivery(
  db: Db,
  event: { id: string; topic: string },
  handle: () => Promise<WebhookOutcome>,
): Promise<WebhookOutcome | "duplicate"> {
  const key = and(
    eq(webhookEvents.source, "shopify"),
    eq(webhookEvents.eventId, event.id),
  );
  await db
    .insert(webhookEvents)
    .values({ source: "shopify", eventId: event.id, topic: event.topic })
    .onConflictDoNothing();
  const [existing] = await db.select().from(webhookEvents).where(key);
  if (existing?.processedAt) return "duplicate";

  const outcome = await handle();
  await db.update(webhookEvents).set({ processedAt: new Date() }).where(key);
  return outcome;
}

export async function handleShopifyEvent(
  db: Db,
  topic: string,
  payload: unknown,
): Promise<WebhookOutcome> {
  if (topic === "orders/paid") return orderPaid(db, orderPayload.parse(payload));
  if (topic === "orders/cancelled") {
    const order = orderPayload.parse(payload);
    return releaseOrder(db, order.id);
  }
  if (topic === "refunds/create") {
    const refund = refundPayload.parse(payload);
    const variants = refund.refund_line_items
      .map((line) => line.line_item?.variant_id)
      .filter((value): value is string => Boolean(value));
    // A refund with no items is a price adjustment; the gift still stands.
    if (variants.length === 0) return { kind: "ignored" };
    return releaseOrder(db, refund.order_id, variants);
  }
  return { kind: "ignored" };
}

async function orderPaid(
  db: Db,
  order: z.infer<typeof orderPayload>,
): Promise<WebhookOutcome> {
  const token = order.note_attributes.find((a) => a.name === "casa_claim")?.value;
  if (!token) return { kind: "ignored" };

  const [claim] = await db
    .select({
      id: registryClaims.id,
      variantId: registryItems.shopifyVariantId,
      variants: products.variants,
    })
    .from(registryClaims)
    .innerJoin(registryItems, eq(registryItems.id, registryClaims.itemId))
    .leftJoin(products, eq(products.id, registryItems.productId))
    .where(eq(registryClaims.claimToken, token));
  if (!claim) return { kind: "ignored" };

  // The token travels through the buyer's browser, so the order must also
  // contain the gift itself. Any size of the same product counts.
  const accepted = new Set([
    claim.variantId,
    ...(claim.variants ?? []).map((variant) => variant.id),
  ]);
  const matching = order.line_items.filter(
    (line) => line.variant_id && accepted.has(line.variant_id),
  );
  if (matching.length === 0) return { kind: "ignored" };

  const amountCents = matching.reduce(
    (sum, line) => sum + Math.round(Number(line.price) * 100) * line.quantity,
    0,
  );
  const updated = await markPurchased(db, token, {
    amountCents,
    orderId: order.id,
    orderName: order.name ?? null,
  });
  return updated ? { kind: "purchased", claimId: updated } : { kind: "ignored" };
}

async function releaseOrder(
  db: Db,
  orderId: string,
  variantIds?: string[],
): Promise<WebhookOutcome> {
  const claims = await db
    .select({
      id: registryClaims.id,
      token: registryClaims.claimToken,
      variantId: registryItems.shopifyVariantId,
      variants: products.variants,
    })
    .from(registryClaims)
    .innerJoin(registryItems, eq(registryItems.id, registryClaims.itemId))
    .leftJoin(products, eq(products.id, registryItems.productId))
    .where(eq(registryClaims.shopifyOrderId, orderId));

  const released: string[] = [];
  for (const claim of claims) {
    const own = [claim.variantId, ...(claim.variants ?? []).map((v) => v.id)];
    if (variantIds && !variantIds.some((variant) => own.includes(variant))) continue;
    if (await releaseClaim(db, { token: claim.token }, { evenIfPurchased: true })) {
      released.push(claim.id);
    }
  }
  return released.length > 0
    ? { kind: "released", claimIds: released }
    : { kind: "ignored" };
}
