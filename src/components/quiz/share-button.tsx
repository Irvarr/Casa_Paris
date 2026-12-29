"use client";

import { useState } from "react";

import { button } from "@/components/ui";
import { useMessages } from "@/i18n/client";
import { fmt } from "@/i18n/define";
import { capture } from "@/lib/analytics/posthog-client";
import { AnalyticsEvent } from "@/lib/analytics/events";

interface ShareButtonProps {
  quizSlug: string;
  resultTitle: string;
  /** The result's own URL — unlike the old engine, results are addressable. */
  url: string;
}

export function ShareButton({ quizSlug, resultTitle, url }: ShareButtonProps) {
  const t = useMessages("quiz");
  const [copied, setCopied] = useState(false);

  async function share() {
    capture(AnalyticsEvent.QuizResultShared, {
      quiz_slug: quizSlug,
      result_token: url.split("/").pop(),
    });

    const text = fmt(t.shareText, { title: resultTitle });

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
      className={button.secondary}
    >
      {copied ? t.linkCopied : t.share}
    </button>
  );
}
