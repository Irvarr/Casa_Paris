import { createHmac, timingSafeEqual } from "node:crypto";
import { and, eq, sql } from "drizzle-orm";
import { z } from "zod";

import { giftOrders, products, registryClaims, webhookEvents } from "@/db/schema";
import type { Db } from "@/db/seed/types";
import { applyPayment } from "@/lib/registry/claims";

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
  id,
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
  /** A refund or cancellation changed a paid gift, perhaps reopening it. */
  | { kind: "adjusted"; claimId: string };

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
    if (!claimTokenOf(order)) return { kind: "ignored" };
    const now = new Date();
    return orderReversed(db, order.id, { cancelledAt: now }, { cancelledAt: now });
  }
  if (topic === "refunds/create") {
    const refund = refundPayload.parse(payload);
    const units: Record<string, number> = {};
    for (const { quantity, line_item: line } of refund.refund_line_items) {
      if (line?.variant_id) {
        units[line.variant_id] = (units[line.variant_id] ?? 0) + quantity;
      }
    }
    // A refund with no items is a price adjustment; the gift still stands.
    if (Object.keys(units).length === 0) return { kind: "ignored" };
    const refunds = { [refund.id]: units };
    return orderReversed(
      db,
      refund.order_id,
      { refunds },
      { refunds: sql`${giftOrders.refunds} || ${JSON.stringify(refunds)}::jsonb` },
    );
  }
  return { kind: "ignored" };
}

const claimTokenOf = (order: z.infer<typeof orderPayload>) =>
  order.note_attributes.find((a) => a.name === "casa_claim")?.value;

async function orderPaid(
  db: Db,
  order: z.infer<typeof orderPayload>,
): Promise<WebhookOutcome> {
  const token = claimTokenOf(order);
  if (!token) return { kind: "ignored" };

  const [claim] = await db
    .select({ id: registryClaims.id })
    .from(registryClaims)
    .where(eq(registryClaims.claimToken, token));
  if (!claim) return { kind: "ignored" };

  // The token travels through the buyer's browser, so the order must also
  // contain the gift itself.
  const accepted = await acceptedVariants(db, claim.id);
  const matching = order.line_items.filter(
    (line) => line.variant_id && accepted.has(line.variant_id),
  );
  const units = matching.reduce((sum, line) => sum + line.quantity, 0);
  if (units < 1) return { kind: "ignored" };

  const paid = {
    claimId: claim.id,
    name: order.name ?? null,
    units,
    amountCents: matching.reduce(
      (sum, line) => sum + Math.round(Number(line.price) * 100) * line.quantity,
      0,
    ),
  };
  await db
    .insert(giftOrders)
    .values({ shopifyOrderId: order.id, ...paid })
    .onConflictDoUpdate({
      target: giftOrders.shopifyOrderId,
      set: { ...paid, updatedAt: new Date() },
    });

  const status = await settle(db, claim.id, { reopen: true });
  return status === "purchased"
    ? { kind: "purchased", claimId: claim.id }
    : { kind: "ignored" };
}

/** Notes a refund or cancellation, even for an order we haven't seen paid yet. */
async function orderReversed(
  db: Db,
  shopifyOrderId: string,
  values: Partial<typeof giftOrders.$inferInsert>,
  set: Parameters<
    ReturnType<ReturnType<Db["insert"]>["values"]>["onConflictDoUpdate"]
  >[0]["set"],
): Promise<WebhookOutcome> {
  const [order] = await db
    .insert(giftOrders)
    .values({ shopifyOrderId, ...values })
    .onConflictDoUpdate({
      target: giftOrders.shopifyOrderId,
      set: { ...set, updatedAt: new Date() },
    })
    .returning({ claimId: giftOrders.claimId });
  if (!order.claimId) return { kind: "ignored" };

  const status = await settle(db, order.claimId, { reopen: false });
  return status ? { kind: "adjusted", claimId: order.claimId } : { kind: "ignored" };
}

/** The variant that was chosen, and any other size of the same product. */
async function acceptedVariants(db: Db, claimId: string): Promise<Set<string>> {
  const [claim] = await db
    .select({ variantId: registryClaims.shopifyVariantId, variants: products.variants })
    .from(registryClaims)
    .leftJoin(products, eq(products.id, registryClaims.productId))
    .where(eq(registryClaims.id, claimId));
  const ids = [claim?.variantId, ...(claim?.variants ?? []).map((v) => v.id)];
  return new Set(ids.filter((value): value is string => Boolean(value)));
}

type GiftOrder = Pick<
  typeof giftOrders.$inferSelect,
  "name" | "units" | "amountCents" | "refunds" | "cancelledAt"
>;

/** What was paid across a gift's orders, less refunds and cancellations. */
export function paidTotal(orders: GiftOrder[], accepted: Set<string>) {
  let units = 0;
  let amountCents = 0;
  const names: string[] = [];
  for (const order of orders) {
    if (order.cancelledAt || order.units < 1) continue;
    const refunded = Object.values(order.refunds)
      .flatMap((refund) => Object.entries(refund))
      .reduce((sum, [variant, count]) => (accepted.has(variant) ? sum + count : sum), 0);
    const kept = Math.max(0, order.units - refunded);
    if (kept === 0) continue;
    units += kept;
    amountCents += Math.round((order.amountCents * kept) / order.units);
    if (order.name) names.push(order.name);
  }
  return { units, amountCents, orderName: names.join(", ") || null };
}

/**
 * Brings the claim in line with its orders. Reading and writing are separate
 * statements, so it reads again afterwards: whichever of two simultaneous
 * events writes last also sees the other's order.
 */
async function settle(db: Db, claimId: string, { reopen }: { reopen: boolean }) {
  const accepted = await acceptedVariants(db, claimId);
  const read = async () =>
    paidTotal(
      await db
        .select()
        .from(giftOrders)
        .where(eq(giftOrders.claimId, claimId))
        .orderBy(giftOrders.createdAt),
      accepted,
    );

  let paid = await read();
  for (let attempt = 0; ; attempt += 1) {
    const status = await applyPayment(db, claimId, {
      ...paid,
      paidUnits: paid.units,
      reopen,
    });
    const latest = await read();
    if (attempt >= 4 || JSON.stringify(latest) === JSON.stringify(paid)) return status;
    paid = latest;
  }
}
