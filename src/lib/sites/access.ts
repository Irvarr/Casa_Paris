import "server-only";
import { createHmac } from "node:crypto";
import { cookies } from "next/headers";

import { serverEnv } from "@/lib/env";
import { tokensMatch } from "@/lib/tokens";

const cookieName = (slug: string) => `casa_site_${slug}`;

/** Tied to the current passcode, so changing it locks everyone out again. */
export function passProof(slug: string, passcode: string): string {
  return createHmac("sha256", serverEnv.authSecret)
    .update(`site:${slug}:${passcode}`)
    .digest("base64url");
}

export function normalizePasscode(value: string): string {
  return value.trim().toLowerCase();
}

export async function rememberPass(slug: string, passcode: string): Promise<void> {
  (await cookies()).set(cookieName(slug), passProof(slug, passcode), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 90,
  });
}

export async function hasPass(slug: string, passcode: string): Promise<boolean> {
  const value = (await cookies()).get(cookieName(slug))?.value;
  return Boolean(value) && tokensMatch(value!, passProof(slug, passcode));
}
