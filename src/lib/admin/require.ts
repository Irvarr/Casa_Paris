import "server-only";
import { notFound, redirect } from "next/navigation";

import { getSession, type SessionUser } from "@/lib/auth/session";
import { serverEnv } from "@/lib/env";

export function isAdminEmail(email: string, allowed = serverEnv.adminEmails): boolean {
  return allowed.includes(email.trim().toLowerCase());
}

/**
 * For every admin page and every admin action. Anyone else gets a 404, so the
 * page doesn't confirm it exists. The address is proven by the sign-in link.
 */
export async function requireAdmin(): Promise<SessionUser> {
  const user = await getSession();
  if (!user) redirect("/login?next=/admin");
  if (!isAdminEmail(user.email)) notFound();
  return user;
}
