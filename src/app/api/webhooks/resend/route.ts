import { createHmac, timingSafeEqual } from "node:crypto";
import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";

import { getDb } from "@/db";
import { guestInvites } from "@/db/schema";
import { serverEnv } from "@/lib/env";

/** Resend event type -> the invite status we record. */
const statusByEvent: Record<string, "sent" | "delivered" | "bounced" | "complained" | "failed"> = {
  "email.sent": "sent",
  "email.delivered": "delivered",
  "email.bounced": "bounced",
  "email.complained": "complained",
  "email.delivery_delayed": "sent",
  "email.failed": "failed",
};

/**
 * Verifies the Svix signature Resend sends.
 *
 * The signed payload is `${id}.${timestamp}.${body}`, and the header may carry
 * several space-separated `v1,<base64>` signatures during key rotation — any
 * match is valid.
 */
function isSignatureValid(
  secret: string,
  id: string,
  timestamp: string,
  body: string,
  header: string,
): boolean {
  // Svix secrets are prefixed and base64-encoded.
  const key = Buffer.from(secret.replace(/^whsec_/, ""), "base64");
  const expected = createHmac("sha256", key)
    .update(`${id}.${timestamp}.${body}`)
    .digest("base64");
  const expectedBuf = Buffer.from(expected);

  return header.split(" ").some((part) => {
    const value = part.startsWith("v1,") ? part.slice(3) : part;
    const candidate = Buffer.from(value);
    if (candidate.length !== expectedBuf.length) return false;
    return timingSafeEqual(candidate, expectedBuf);
  });
}

/**
 * Delivery-status webhook. Keeps `guest_invites` current so the RSVP dashboard
 * can flag an address that bounced instead of the owner assuming the guest is
 * just slow to reply.
 */
export async function POST(request: Request) {
  const secret = serverEnv.resendWebhookSecret;
  const body = await request.text();

  // Unsigned requests are refused rather than trusted — anyone can POST here.
  if (!secret) {
    return NextResponse.json(
      { error: "webhook not configured" },
      { status: 503 },
    );
  }

  const id = request.headers.get("svix-id");
  const timestamp = request.headers.get("svix-timestamp");
  const signature = request.headers.get("svix-signature");

  if (!id || !timestamp || !signature) {
    return NextResponse.json({ error: "missing signature" }, { status: 401 });
  }

  // Reject replays of an old signed payload.
  const age = Math.abs(Date.now() / 1000 - Number(timestamp));
  if (!Number.isFinite(age) || age > 300) {
    return NextResponse.json({ error: "stale timestamp" }, { status: 401 });
  }

  if (!isSignatureValid(secret, id, timestamp, body, signature)) {
    return NextResponse.json({ error: "bad signature" }, { status: 401 });
  }

  let event: { type?: string; data?: { email_id?: string } };
  try {
    event = JSON.parse(body);
  } catch {
    return NextResponse.json({ error: "invalid json" }, { status: 400 });
  }

  const status = event.type ? statusByEvent[event.type] : undefined;
  const messageId = event.data?.email_id;

  // Unknown event types are acknowledged, not retried.
  if (!status || !messageId) return NextResponse.json({ ok: true });

  await getDb()
    .update(guestInvites)
    .set({
      status,
      deliveredAt: status === "delivered" ? new Date() : undefined,
    })
    .where(eq(guestInvites.resendMessageId, messageId));

  return NextResponse.json({ ok: true });
}
