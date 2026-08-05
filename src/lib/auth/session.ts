import "server-only";
import { and, eq, gt } from "drizzle-orm";
import { cookies } from "next/headers";

import { getDb } from "@/db";
import { sessions, users } from "@/db/schema";
import { generateSecretToken, hashToken } from "@/lib/tokens";

export const SESSION_COOKIE = "casa_session";

/** 30 days. Long enough that a bride planning over months stays signed in. */
const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000;

export interface SessionUser {
  id: string;
  email: string;
  name: string | null;
}

/**
 * Issues a session and sets the cookie.
 *
 * Only the SHA-256 hash of the token reaches the database, so a leaked dump
 * can't be replayed as a live session.
 */
export async function createSession(userId: string): Promise<void> {
  const token = generateSecretToken();
  const expires = new Date(Date.now() + SESSION_TTL_MS);

  await getDb().insert(sessions).values({
    sessionToken: hashToken(token),
    userId,
    expires,
  });

  const store = await cookies();
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires,
  });
}

/** The signed-in user, or null. Never throws on a bad or stale cookie. */
export async function getSession(): Promise<SessionUser | null> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const rows = await getDb()
    .select({
      id: users.id,
      email: users.email,
      name: users.name,
    })
    .from(sessions)
    .innerJoin(users, eq(users.id, sessions.userId))
    .where(
      and(
        eq(sessions.sessionToken, hashToken(token)),
        gt(sessions.expires, new Date()),
      ),
    )
    .limit(1);

  return rows[0] ?? null;
}

export async function destroySession(): Promise<void> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;

  if (token) {
    await getDb()
      .delete(sessions)
      .where(eq(sessions.sessionToken, hashToken(token)));
  }

  store.delete(SESSION_COOKIE);
}
