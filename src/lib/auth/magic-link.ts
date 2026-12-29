import "server-only";
import { and, eq, isNull } from "drizzle-orm";

import { getDb } from "@/db";
import { users, verificationTokens } from "@/db/schema";
import { sendEmail } from "@/lib/email/resend";
import { magicLinkEmail } from "@/lib/email/templates/magic-link";
import { localePath, type Locale } from "@/i18n/config";
import { absoluteUrl } from "@/lib/env";
import { generateSecretToken, hashToken } from "@/lib/tokens";

/** Short-lived: a login link sitting in an inbox is a standing key. */
const TOKEN_TTL_MS = 15 * 60 * 1000;

/**
 * Local use only, because showing the link lets anyone sign in as anyone. A
 * production site must say it's on localhost: a live one that forgot to set its
 * address must not count.
 */
export function allowsOnScreenLinks(env: Partial<NodeJS.ProcessEnv>): boolean {
  if (env.VERCEL) return false;
  const address = env.NEXT_PUBLIC_APP_URL;
  if (!address) return env.NODE_ENV !== "production";
  const { hostname } = new URL(address);
  return hostname === "localhost" || hostname === "127.0.0.1";
}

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
  { locale = "en", next }: { locale?: Locale; next?: string | null } = {},
): Promise<RequestResult> {
  const email = normalizeEmail(rawEmail);
  const canSendEmail = Boolean(process.env.RESEND_API_KEY);

  // Showing the link on screen would let anyone sign in as anyone, so a live
  // site without email refuses sign-in instead.
  if (!canSendEmail && !allowsOnScreenLinks(process.env)) {
    console.error("Sign-in refused: RESEND_API_KEY is not set.");
    return { ok: false, error: "email not configured" };
  }

  const token = generateSecretToken();
  const expires = new Date(Date.now() + TOKEN_TTL_MS);

  await getDb().insert(verificationTokens).values({
    identifier: email,
    token: hashToken(token),
    expires,
  });

  const params = new URLSearchParams({ token, email });
  if (next) params.set("next", next);
  const url = absoluteUrl(localePath(locale, `/login/confirm?${params}`));

  if (!canSendEmail) {
    console.log(`\n[magic link] ${email}\n${url}\n`);
    return { ok: true, devLink: url };
  }

  const { subject, html, text } = magicLinkEmail(url, locale);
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
