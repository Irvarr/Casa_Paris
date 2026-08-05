"use client";

import { AnalyticsEvent } from "@/lib/analytics/events";
import { capture } from "@/lib/analytics/posthog-client";
import type { OutcomeLink } from "@/lib/quiz/schema";

interface OutcomeLinksProps {
  links: OutcomeLink[];
  quizSlug: string;
  resultToken: string;
}

/**
 * The handoff to Shopify. Clicks are tracked so we can tell which archetypes
 * actually drive traffic to the store.
 */
export function OutcomeLinks({
  links,
  quizSlug,
  resultToken,
}: OutcomeLinksProps) {
  if (links.length === 0) return null;

  return (
    <div className="flex flex-wrap justify-center gap-3">
      {links.map((link, index) => (
        <a
          key={link.url}
          href={link.url}
          onClick={() =>
            capture(AnalyticsEvent.QuizOutboundLinkClicked, {
              quiz_slug: quizSlug,
              result_token: resultToken,
              link_kind: link.kind,
              link_url: link.url,
            })
          }
          className={
            index === 0
              ? "rounded-brand bg-brand-primary px-6 py-3 text-white transition-colors hover:bg-brand-accent"
              : "rounded-brand border border-brand-border px-6 py-3 text-brand-accent transition-colors hover:bg-brand-secondary"
          }
        >
          {link.label}
        </a>
      ))}
    </div>
  );
}
