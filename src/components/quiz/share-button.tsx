"use client";

import { useState } from "react";

import { capture } from "@/lib/analytics/posthog-client";
import { AnalyticsEvent } from "@/lib/analytics/events";

interface ShareButtonProps {
  quizSlug: string;
  resultTitle: string;
  /** The result's own URL — unlike the old engine, results are addressable. */
  url: string;
}

export function ShareButton({ quizSlug, resultTitle, url }: ShareButtonProps) {
  const [copied, setCopied] = useState(false);

  async function share() {
    capture(AnalyticsEvent.QuizResultShared, {
      quiz_slug: quizSlug,
      result_token: url.split("/").pop(),
    });

    const text = `${resultTitle} — take the quiz:`;

    if (navigator.share) {
      try {
        await navigator.share({ title: resultTitle, text, url });
        return;
      } catch {
        // User dismissed the sheet, or the browser refused. Fall through.
      }
    }

    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked; nothing useful left to try.
    }
  }

  return (
    <button
      type="button"
      onClick={share}
      className="rounded-brand border border-brand-border px-6 py-3 text-brand-accent transition-colors hover:bg-brand-secondary"
    >
      {copied ? "Link copied!" : "Share my result"}
    </button>
  );
}
