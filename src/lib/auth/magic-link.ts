import "server-only";
import { and, eq, isNull } from "drizzle-orm";

import { getDb } from "@/db";
import { users, verificationTokens } from "@/db/schema";
import { sendEmail } from "@/lib/email/resend";
import { magicLinkEmail } from "@/lib/email/templates/magic-link";
import { absoluteUrl } from "@/lib/env";
import { generateSecretToken, hashToken } from "@/lib/tokens";

/** Short-lived: a login link sitting in an inbox is a standing key. */
const TOKEN_TTL_MS = 15 * 60 * 1000;

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export type RequestResult =
  | { ok: true; devLink?: string }
  | { ok: false; error: string };

/**
 * Issues a magic link.
 *
 * No user row is created here — an unverified address must not become an
 * account, otherwise anyone could squat arbitrary emails. The user is created
 * on successful verification instead.
 */
export async function requestMagicLink(
  rawEmail: string,
): Promise<RequestResult> {
  const email = normalizeEmail(rawEmail);
  const token = generateSecretToken();
  const expires = new Date(Date.now() + TOKEN_TTL_MS);

  await getDb().insert(verificationTokens).values({
    identifier: email,
    token: hashToken(token),
    expires,
  });

  const url = absoluteUrl(
    `/auth/verify?token=${encodeURIComponent(token)}&email=${encodeURIComponent(email)}`,
  );

  // Without Resend configured (local dev), surface the link instead of
  // silently failing. Guarded on the key being absent, never on NODE_ENV.
  if (!process.env.RESEND_API_KEY) {
    console.log(`\n[magic link] ${email}\n${url}\n`);
    return { ok: true, devLink: url };
  }

  const { subject, html, text } = magicLinkEmail(url);
  const sent = await sendEmail({ to: email, subject, html, text });

  if (!sent.ok) return { ok: false, error: sent.error };
  return { ok: true };
}

export type VerifyResult =
  | { ok: true; userId: string }
  | { ok: false; error: "invalid" | "expired" };

/**
 * Consumes a magic link and returns the user, creating them on first login.
 *
 * The token is marked consumed in the same statement that claims it, so a
 * link that is clicked twice (or raced) only ever succeeds once.
 */
export async function verifyMagicLink(
  rawEmail: string,
  token: string,
): Promise<VerifyResult> {
  const email = normalizeEmail(rawEmail);
  const db = getDb();

  const claimed = await db
    .update(verificationTokens)
    .set({ consumedAt: new Date() })
    .where(
      and(
        eq(verificationTokens.identifier, email),
        eq(verificationTokens.token, hashToken(token)),
        isNull(verificationTokens.consumedAt),
      ),
    )
    .returning({ expires: verificationTokens.expires });

  const row = claimed[0];
  if (!row) return { ok: false, error: "invalid" };
  if (row.expires.getTime() < Date.now()) return { ok: false, error: "expired" };

  const existing = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.email, email))
    .limit(1);

  if (existing[0]) {
    await db
      .update(users)
      .set({ emailVerified: new Date(), updatedAt: new Date() })
      .where(eq(users.id, existing[0].id));
    return { ok: true, userId: existing[0].id };
  }

  const created = await db
    .insert(users)
    .values({ email, emailVerified: new Date() })
    .returning({ id: users.id });

  return { ok: true, userId: created[0].id };
}
