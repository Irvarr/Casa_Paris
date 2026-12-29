import { redirect } from "next/navigation";
import type { NextRequest } from "next/server";

import { localePath, toLocale } from "@/i18n/config";
import { verifyMagicLink } from "@/lib/auth/magic-link";
import { safeNextPath } from "@/lib/auth/next-path";
import { createSession } from "@/lib/auth/session";

/**
 * Magic-link callback. Failures go back to /login rather than rendering here,
 * so a stale link never leaves someone on a dead-end URL.
 */
export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const token = params.get("token");
  const email = params.get("email");
  const locale = toLocale(params.get("lang"));

  if (!token || !email) redirect(localePath(locale, "/login?error=invalid"));

  const result = await verifyMagicLink(email, token);
  if (!result.ok) redirect(localePath(locale, `/login?error=${result.error}`));

  await createSession(result.userId);
  redirect(safeNextPath(params.get("next")) ?? localePath(locale, "/dashboard"));
}
