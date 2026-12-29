import { and, eq, isNull } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";

import { getDb } from "@/db";
import { quizResponses, quizzes, subscribers } from "@/db/schema";
import { AnalyticsEvent } from "@/lib/analytics/events";
import { captureServer } from "@/lib/analytics/posthog-server";
import { getEmailListProvider } from "@/lib/email/list-provider";
import { allowRequest } from "@/lib/rate-limit";
import { upsertSubscriber } from "@/lib/subscribers";

const bodySchema = z.object({
  email: z.email().max(320),
  /** Optional: ties the signup to the quiz result that produced it. */
  resultToken: z.string().min(1).optional(),
  consent: z.boolean().default(false),
});

/**
 * Email capture.
 *
 * Postgres is the system of record — the subscriber is written first and the
 * response returns success regardless of whether the downstream ESP sync works.
 * A marketing-list outage must never cost us the address.
 */
export async function POST(request: Request) {
  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "invalid email" }, { status: 400 });
  }

  if (!(await allowRequest("subscribe", { limit: 20, windowSeconds: 3600 }))) {
    return NextResponse.json({ error: "too many requests" }, { status: 429 });
  }

  const email = parsed.data.email.trim().toLowerCase();
  const { resultToken, consent } = parsed.data;
  const db = getDb();

  let tags: string[] = [];
  let quizSlug: string | undefined;
  let outcomeKey: string | undefined;
  let distinctIdForEvent: string | undefined;

  if (resultToken) {
    const rows = await db
      .select({
        id: quizResponses.id,
        outcomeKey: quizResponses.outcomeKey,
        posthogDistinctId: quizResponses.posthogDistinctId,
        quizSlug: quizzes.slug,
      })
      .from(quizResponses)
      .innerJoin(quizzes, eq(quizzes.id, quizResponses.quizId))
      .where(eq(quizResponses.publicToken, resultToken))
      .limit(1);

    const response = rows[0];
    if (response) {
      outcomeKey = response.outcomeKey ?? undefined;
      distinctIdForEvent = response.posthogDistinctId ?? undefined;
      quizSlug = response.quizSlug;
      tags = [
        `quiz:${response.quizSlug}`,
        ...(outcomeKey ? [`outcome:${outcomeKey}`] : []),
      ];

      await db
        .update(quizResponses)
        .set({ email, emailCapturedAt: new Date() })
        // Result links get shared, so a friend's sign-up mustn't replace the owner's.
        .where(and(eq(quizResponses.id, response.id), isNull(quizResponses.email)));
    }
  }

  await upsertSubscriber(db, { email, source: "quiz", consent, tags });

  // Best-effort downstream sync; never fails the request.
  const provider = getEmailListProvider();
  const sync = await provider
    .upsert({
      email,
      tags,
      properties: {
        ...(quizSlug ? { quiz_slug: quizSlug } : {}),
        ...(outcomeKey ? { outcome_key: outcomeKey } : {}),
      },
    })
    .catch(() => ({ ok: false as const, error: "sync threw" }));

  if (sync.ok && sync.provider !== "noop") {
    await db
      .update(subscribers)
      .set({
        provider: sync.provider,
        providerContactId: sync.providerContactId,
        syncedAt: new Date(),
      })
      .where(eq(subscribers.email, email));
  }

  if (distinctIdForEvent) {
    await captureServer(distinctIdForEvent, AnalyticsEvent.QuizEmailCaptured, {
      quiz_slug: quizSlug ?? "",
      outcome_key: outcomeKey,
      result_token: resultToken,
    });
  }

  return NextResponse.json({ ok: true });
}
