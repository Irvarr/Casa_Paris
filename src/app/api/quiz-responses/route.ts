import { NextResponse } from "next/server";
import { z } from "zod";

import { getDb } from "@/db";
import { quizResponses } from "@/db/schema";
import { AnalyticsEvent } from "@/lib/analytics/events";
import { captureServer } from "@/lib/analytics/posthog-server";
import { getPublishedQuiz } from "@/lib/quiz/queries";
import { IncompleteQuizError, scoreQuiz } from "@/lib/quiz/scoring";
import { allowRequest } from "@/lib/rate-limit";
import { generatePublicToken } from "@/lib/tokens";

const bodySchema = z.object({
  quizSlug: z.string().min(1),
  answers: z.record(z.string(), z.string()),
  distinctId: z.string().optional(),
});

/**
 * Persists a completed quiz and returns its shareable token.
 *
 * Scoring happens here, not in the browser: the stored result must be
 * authoritative, and `quiz_completed` fires server-side so an ad blocker can't
 * silently drop the conversion event.
 */
export async function POST(request: Request) {
  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "invalid request body" }, { status: 400 });
  }

  if (!(await allowRequest("quiz", { limit: 120, windowSeconds: 3600 }))) {
    return NextResponse.json({ error: "too many requests" }, { status: 429 });
  }

  const { quizSlug, answers, distinctId } = parsed.data;

  const quiz = await getPublishedQuiz(quizSlug);
  if (!quiz) {
    return NextResponse.json({ error: "quiz not found" }, { status: 404 });
  }

  let scored;
  try {
    scored = scoreQuiz(answers, quiz.content);
  } catch (error) {
    if (error instanceof IncompleteQuizError) {
      return NextResponse.json(
        { error: "incomplete", missing: error.missingQuestionIds },
        { status: 422 },
      );
    }
    throw error;
  }

  const token = generatePublicToken();
  const now = new Date();

  await getDb()
    .insert(quizResponses)
    .values({
      publicToken: token,
      quizId: quiz.id,
      quizVersionId: quiz.versionId,
      answers,
      scores: scored.scores,
      outcomeKey: scored.outcome.key,
      // Snapshot the copy so a shared link survives the quiz being rewritten.
      resultSnapshot: scored.outcome,
      completedAt: now,
      posthogDistinctId: distinctId ?? null,
    });

  if (distinctId) {
    await captureServer(distinctId, AnalyticsEvent.QuizCompleted, {
      quiz_slug: quiz.slug,
      quiz_version: quiz.version,
      outcome_key: scored.outcome.key,
      archetype: scored.archetype,
      result_token: token,
    });
  }

  return NextResponse.json({ token });
}
