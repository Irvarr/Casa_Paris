"use client";

import { useState } from "react";

import { button, field, Field, FormError } from "@/components/ui";
import { useFormAction } from "@/components/use-form-action";
import { useLocale, useMessages } from "@/i18n/client";
import { fmt, plural } from "@/i18n/define";
import { submitRsvpAction, type RsvpState } from "@/lib/guests/rsvp-actions";

interface RsvpFormProps {
  inviteToken: string;
  maxPlusOnes: number;
  current: {
    rsvpStatus: "pending" | "yes" | "no" | "maybe";
    plusOnesCount: number;
    plusOneNames: string[];
    dietaryNotes: string | null;
    message: string | null;
  };
}

const choices = ["yes", "maybe", "no"] as const;

export function RsvpForm({ inviteToken, maxPlusOnes, current }: RsvpFormProps) {
  const t = useMessages("rsvp");
  const locale = useLocale();
  const { state, pending, form } = useFormAction<RsvpState>(submitRsvpAction);
  const [status, setStatus] = useState<string>(
    current.rsvpStatus === "pending" ? "" : current.rsvpStatus,
  );

  // Plus-ones only make sense on a yes, and only when the host allowed some.
  const showPlusOnes = status === "yes" && maxPlusOnes > 0;

  return (
    <form {...form} className="flex flex-col gap-6">
      <input type="hidden" name="inviteToken" value={inviteToken} />

      <fieldset>
        <legend className="sr-only">{t.legend}</legend>
        <div className="flex flex-col gap-3">
          {choices.map((choice) => (
            <label
              key={choice}
              className="flex min-h-14 cursor-pointer items-center gap-3 rounded-brand border border-brand-border bg-brand-bg px-4 py-3 text-lg has-checked:border-brand-primary has-checked:bg-brand-secondary"
            >
              <input
                type="radio"
                name="rsvpStatus"
                value={choice}
                required
                checked={status === choice}
                onChange={(event) => setStatus(event.target.value)}
                className="size-5 accent-brand-primary"
              />
              {t[choice]}
            </label>
          ))}
        </div>
      </fieldset>

      {showPlusOnes ? (
        <div className="flex flex-col gap-4 rounded-card bg-brand-surface p-5">
          <Field id="plusOnesCount" label={fmt(t.bringing, { count: maxPlusOnes })}>
            <select
              id="plusOnesCount"
              name="plusOnesCount"
              defaultValue={String(current.plusOnesCount)}
              className={field}
            >
              {Array.from({ length: maxPlusOnes + 1 }, (_, i) => (
                <option key={i} value={i}>
                  {i === 0 ? t.justMe : plural(locale, t.extra, i)}
                </option>
              ))}
            </select>
          </Field>

          <Field id="plusOneNames" label={t.names}>
            <input
              id="plusOneNames"
              name="plusOneNames"
              maxLength={500}
              defaultValue={current.plusOneNames.join(", ")}
              placeholder={t.namesPlaceholder}
              className={field}
            />
          </Field>
        </div>
      ) : null}

      {status && status !== "no" ? (
        <Field id="dietaryNotes" label={t.dietary}>
          <input
            id="dietaryNotes"
            name="dietaryNotes"
            maxLength={500}
            defaultValue={current.dietaryNotes ?? ""}
            className={field}
          />
        </Field>
      ) : null}

      <Field id="message" label={t.note}>
        <textarea
          id="message"
          name="message"
          rows={3}
          maxLength={1000}
          defaultValue={current.message ?? ""}
          className={field}
        />
      </Field>

      <FormError>{state.error}</FormError>

      <button type="submit" disabled={pending} className={button.primary}>
        {pending
          ? t.sending
          : current.rsvpStatus === "pending"
            ? t.submit
            : t.update}
      </button>
    </form>
  );
}
