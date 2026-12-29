import { eq } from "drizzle-orm";
import { after, NextResponse } from "next/server";
import { ZodError } from "zod";

import { getDb } from "@/db";
import { registryClaims } from "@/db/schema";
import { serverEnv } from "@/lib/env";
import { notifyClaim } from "@/lib/registry/notify";
import {
  handleShopifyEvent,
  isShopifySignatureValid,
  oncePerDelivery,
} from "@/lib/shopify/webhook";

/** Marks gifts paid, cancelled or refunded from signed Shopify webhooks. */
export async function POST(request: Request) {
  const secret = serverEnv.shopifyWebhookSecret;
  if (!secret) {
    return NextResponse.json({ error: "webhook not configured" }, { status: 503 });
  }

  const body = await request.text();
  if (
    !isShopifySignatureValid(secret, body, request.headers.get("x-shopify-hmac-sha256"))
  ) {
    return NextResponse.json({ error: "bad signature" }, { status: 401 });
  }

  const id = request.headers.get("x-shopify-webhook-id");
  const topic = request.headers.get("x-shopify-topic");
  if (!id || !topic) {
    return NextResponse.json({ error: "missing headers" }, { status: 400 });
  }

  const db = getDb();
  try {
    const outcome = await oncePerDelivery(db, { id, topic }, async () =>
      handleShopifyEvent(db, topic, JSON.parse(body)),
    );
    if (outcome !== "duplicate" && outcome.kind === "purchased") {
      const [claim] = await db
        .select({ token: registryClaims.claimToken })
        .from(registryClaims)
        .where(eq(registryClaims.id, outcome.claimId));
      if (claim) after(() => notifyClaim(claim.token, { sponsorToo: false }));
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    // Retrying can't fix a payload we don't understand; anything else might.
    const malformed = error instanceof ZodError || error instanceof SyntaxError;
    console.error(`Shopify ${topic} webhook failed`, error);
    return NextResponse.json(
      { error: "not processed" },
      { status: malformed ? 422 : 500 },
    );
  }
}
