import { redirect } from "next/navigation";
import type { NextRequest } from "next/server";

import { verifyMagicLink } from "@/lib/auth/magic-link";
import { createSession } from "@/lib/auth/session";

/**
 * Magic-link callback. Consumes the token, establishes a session, and sends
 * the user to their dashboard.
 *
 * Failure modes are reported back to /login rather than rendered here, so a
 * stale link never leaves someone on a dead-end URL.
 */
export async function GET(request: NextRequest) {
  const token = request.nextUrl.searchParams.get("token");
  const email = request.nextUrl.searchParams.get("email");

  if (!token || !email) redirect("/login?error=invalid");

  const result = await verifyMagicLink(email, token);
  if (!result.ok) redirect(`/login?error=${result.error}`);

  await createSession(result.userId);
  redirect("/dashboard");
}
