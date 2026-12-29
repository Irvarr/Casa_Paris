"use client";

import { useState, useTransition } from "react";

import { button, FormError } from "@/components/ui";
import { useMessages } from "@/i18n/client";
import { AnalyticsEvent } from "@/lib/analytics/events";
import { capture } from "@/lib/analytics/posthog-client";
import { saveDraftAction } from "@/lib/planning/actions";
import type { PlanningDraftInput } from "@/lib/planning/draft";

export type EventType = PlanningDraftInput["eventType"];

export function SaveTool({
  body,
  draft,
}: {
  body: string;
  draft: () => PlanningDraftInput;
}) {
  const t = useMessages("tools");
  const [error, setError] = useState<string>();
  const [pending, startTransition] = useTransition();

  return (
    <div className="no-print rounded-card bg-brand-blush p-6">
      <p className="max-w-xl">{body}</p>
      <button
        type="button"
        disabled={pending}
        onClick={() => {
          const input = draft();
          capture(AnalyticsEvent.ToolSaved, { tool: input.tool });
          startTransition(async () => {
            const result = await saveDraftAction(input);
            setError(result?.error);
          });
        }}
        className={`${button.accent} mt-4`}
      >
        {pending ? t.saving : t.save}
      </button>
      <FormError>{error}</FormError>
    </div>
  );
}

export function EventTypeChoice({
  value,
  onChange,
}: {
  value: EventType;
  onChange: (value: EventType) => void;
}) {
  const t = useMessages("tools");
  const common = useMessages("common");
  return (
    <fieldset className="no-print">
      <legend className="text-sm font-semibold">{t.eventType}</legend>
      <div className="mt-1.5 inline-flex rounded-full border border-brand-border p-1">
        {(["quinceanera", "wedding"] as const).map((type) => (
          <label
            key={type}
            className="flex min-h-11 cursor-pointer items-center rounded-full px-5 font-semibold transition-colors has-checked:bg-brand-primary has-checked:text-white has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand-marigold"
          >
            <input
              type="radio"
              name="tool-event-type"
              value={type}
              checked={value === type}
              onChange={() => onChange(type)}
              className="sr-only"
            />
            {common[type]}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function PrintButton() {
  const t = useMessages("tools");
  return (
    <button type="button" onClick={() => window.print()} className={button.secondary}>
      {t.print}
    </button>
  );
}
