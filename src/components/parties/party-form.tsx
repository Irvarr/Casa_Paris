"use client";

import { useActionState } from "react";

import { button, field, Field, FormError, FormSuccess, label } from "@/components/ui";
import { useLocale, useMessages } from "@/i18n/client";
import type { ActionState } from "@/lib/parties/actions";

type PartyAction = (
  state: ActionState,
  formData: FormData,
) => Promise<ActionState>;

interface PartyFormProps {
  action: PartyAction;
  submitLabel: string;
  partyId?: string;
  /** Token of work saved from a free tool. */
  draft?: string;
  defaults?: {
    name?: string;
    eventType?: string;
    eventDate?: string | null;
    eventLocation?: string | null;
    locale?: string;
    notes?: string | null;
  };
}

const choice =
  "flex min-h-12 cursor-pointer items-center gap-3 rounded-brand border border-brand-border bg-brand-bg px-4 py-2.5 has-checked:border-brand-primary has-checked:bg-brand-secondary";

export function PartyForm({
  action,
  submitLabel,
  partyId,
  draft,
  defaults,
}: PartyFormProps) {
  const t = useMessages("party");
  const common = useMessages("common");
  const locale = useLocale();
  const [state, formAction, pending] = useActionState<ActionState, FormData>(
    action,
    {},
  );

  return (
    <form action={formAction} className="flex flex-col gap-6">
      {partyId ? <input type="hidden" name="partyId" value={partyId} /> : null}
      {draft ? <input type="hidden" name="draft" value={draft} /> : null}

      <fieldset>
        <legend className={label}>{t.eventType}</legend>
        <div className="mt-1.5 grid gap-3 sm:grid-cols-2">
          {(["quinceanera", "wedding"] as const).map((value) => (
            <label key={value} className={choice}>
              <input
                type="radio"
                name="eventType"
                value={value}
                required
                defaultChecked={(defaults?.eventType ?? "quinceanera") === value}
                className="size-5 accent-brand-primary"
              />
              {common[value]}
            </label>
          ))}
        </div>
      </fieldset>

      <Field id="name" label={t.eventName}>
        <input
          id="name"
          name="name"
          required
          maxLength={120}
          defaultValue={defaults?.name}
          placeholder={t.eventNamePlaceholder}
          className={field}
        />
      </Field>

      <div className="grid gap-6 sm:grid-cols-2">
        <Field id="eventDate" label={t.eventDate}>
          <input
            id="eventDate"
            name="eventDate"
            type="date"
            defaultValue={defaults?.eventDate ?? ""}
            className={field}
          />
        </Field>
        <Field id="eventLocation" label={t.location}>
          <input
            id="eventLocation"
            name="eventLocation"
            maxLength={200}
            defaultValue={defaults?.eventLocation ?? ""}
            placeholder={common.optional}
            className={field}
          />
        </Field>
      </div>

      <Field id="locale" label={t.language} hint={t.languageHelp}>
        <select
          id="locale"
          name="locale"
          defaultValue={defaults?.locale ?? locale}
          className={field}
        >
          <option value="en">{t.english}</option>
          <option value="es">{t.spanish}</option>
        </select>
      </Field>

      {partyId ? (
        <Field id="notes" label={t.notes}>
          <textarea
            id="notes"
            name="notes"
            rows={3}
            maxLength={2000}
            defaultValue={defaults?.notes ?? ""}
            className={field}
          />
        </Field>
      ) : null}

      <FormError>{state.error}</FormError>
      {state.ok ? <FormSuccess>{common.saved}</FormSuccess> : null}

      <div>
        <button type="submit" disabled={pending} className={button.primary}>
          {pending ? common.saving : submitLabel}
        </button>
      </div>
    </form>
  );
}
