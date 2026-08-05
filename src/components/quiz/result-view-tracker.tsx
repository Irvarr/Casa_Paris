"use client";

import { useEffect } from "react";

import { AnalyticsEvent } from "@/lib/analytics/events";
import { capture } from "@/lib/analytics/posthog-client";

interface ResultViewTrackerProps {
  quizSlug: string;
  outcomeKey: string;
  resultToken: string;
}

/**
 * Fires `quiz_result_viewed` once per mount. Separate from the page so the
 * result itself stays a server component.
 */
export function ResultViewTracker({
  quizSlug,
  outcomeKey,
  resultToken,
}: ResultViewTrackerProps) {
  useEffect(() => {
    capture(AnalyticsEvent.QuizResultViewed, {
      quiz_slug: quizSlug,
      outcome_key: outcomeKey,
      result_token: resultToken,
    });
  }, [quizSlug, outcomeKey, resultToken]);

  return null;
}
