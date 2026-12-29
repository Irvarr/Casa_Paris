import "server-only";
import { createHmac } from "node:crypto";
import { lt, sql } from "drizzle-orm";
import { headers } from "next/headers";

import { getDb } from "@/db";
import { rateLimits } from "@/db/schema";
import type { Db } from "@/db/seed/types";
import { serverEnv } from "@/lib/env";

interface Limit {
  limit: number;
  windowSeconds: number;
  /** What to count. Defaults to the visitor's IP address. */
  subject?: string;
}

/** Counts one attempt and says whether it's within the limit. */
export async function countAttempt(
  db: Db,
  key: string,
  { limit, windowSeconds }: Limit,
  now = new Date(),
): Promise<boolean> {
  const windowMs = windowSeconds * 1000;
  const windowStart = new Date(Math.floor(now.getTime() / windowMs) * windowMs);

  const [row] = await db
    .insert(rateLimits)
    .values({ key, windowStart, count: 1 })
    .onConflictDoUpdate({
      target: [rateLimits.key, rateLimits.windowStart],
      set: { count: sql`${rateLimits.count} + 1` },
    })
    .returning({ count: rateLimits.count });

  // Occasional cleanup keeps the table small without a scheduled job.
  if (row.count === 1 && Math.random() < 0.02) {
    await db
      .delete(rateLimits)
      .where(lt(rateLimits.windowStart, new Date(now.getTime() - 86_400_000)));
  }

  return row.count <= limit;
}

/**
 * Rate limit for a public form. The visitor's address is stored only as a keyed
 * hash, so the table can't be turned back into a list of IPs.
 */
export async function allowRequest(name: string, limit: Limit): Promise<boolean> {
  const subject = limit.subject ?? (await visitorAddress());
  const hashed = createHmac("sha256", serverEnv.authSecret)
    .update(subject)
    .digest("hex")
    .slice(0, 32);
  return countAttempt(getDb(), `${name}:${hashed}`, limit);
}

async function visitorAddress(): Promise<string> {
  const store = await headers();
  const forwarded = store.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || store.get("x-real-ip") || "unknown";
}
