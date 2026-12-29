import { sql } from "drizzle-orm";

import { subscribers } from "@/db/schema";
import type { Db } from "@/db/seed/types";

export interface UpsertSubscriberInput {
  email: string;
  source?: string;
  consent?: boolean;
  tags?: string[];
}

/**
 * Adds or updates a subscriber, unioning tags rather than replacing them — a
 * repeat quiz-taker should accumulate `outcome:` tags, not lose the earlier
 * ones.
 *
 * The union happens in SQL rather than read-modify-write so concurrent signups
 * from the same address can't drop each other's tags.
 */
export async function upsertSubscriber(
  db: Db,
  input: UpsertSubscriberInput,
): Promise<void> {
  const email = input.email.trim().toLowerCase();
  const tags = input.tags ?? [];

  await db
    .insert(subscribers)
    .values({
      email,
      source: input.source ?? "quiz",
      consent: input.consent ?? false,
      tags,
    })
    .onConflictDoUpdate({
      target: subscribers.email,
      set: {
        // Consent only ever turns on here: an unticked box on a later form is
        // not an unsubscribe.
        consent: sql`${subscribers.consent} or ${input.consent ?? false}`,
        updatedAt: new Date(),
        tags: sql`(
          select coalesce(jsonb_agg(distinct value), '[]'::jsonb)
          from jsonb_array_elements(${subscribers.tags} || ${JSON.stringify(tags)}::jsonb) as value
        )`,
      },
    });
}
