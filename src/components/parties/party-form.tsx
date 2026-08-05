"use client";

import { useActionState } from "react";

import type { ActionState } from "@/lib/parties/actions";

type PartyAction = (
  state: ActionState,
  formData: FormData,
) => Promise<ActionState>;

interface PartyFormProps {
  action: PartyAction;
  submitLabel: string;
  partyId?: string;
  defaults?: {
    name: string;
    eventType: string;
    eventDate: string | null;
    eventLocation: string | null;
    notes: string | null;
  };
}

const field =
  "min-h-[52px] w-full rounded-brand border border-brand-border bg-brand-bg px-4 py-3 outline-none focus:border-brand-primary";

export function PartyForm({
  action,
  submitLabel,
  partyId,
  defaults,
}: PartyFormProps) {
  const [state, formAction, pending] = useActionState<ActionState, FormData>(
    action,
    {},
  );

  return (
    <form action={formAction} className="flex flex-col gap-5">
      {partyId ? <input type="hidden" name="partyId" value={partyId} /> : null}

      <div>
        <label htmlFor="name" className="text-sm text-brand-text-light">
          Event name
        </label>
        <input
          id="name"
          name="name"
          required
          maxLength={120}
          defaultValue={defaults?.name}
          placeholder="María's Quinceañera"
          className={`${field} mt-2`}
        />
      </div>

      <fieldset>
        <legend className="text-sm text-brand-text-light">Event type</legend>
        <div className="mt-2 grid gap-3 sm:grid-cols-2">
          {[
            { value: "wedding", label: "Wedding" },
            { value: "quinceanera", label: "Quinceañera" },
          ].map((option) => (
            <label
              key={option.value}
              className="flex min-h-[52px] cursor-pointer items-center gap-3 rounded-brand border border-brand-border bg-brand-bg px-4 py-3 has-checked:border-brand-primary has-checked:bg-brand-secondary"
            >
              <input
                type="radio"
                name="eventType"
                value={option.value}
                required
                defaultChecked={
                  (defaults?.eventType ?? "wedding") === option.value
                }
              />
              {option.label}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="eventDate" className="text-sm text-brand-text-light">
            Event date
          </label>
          <input
            id="eventDate"
            name="eventDate"
            type="date"
            defaultValue={defaults?.eventDate ?? ""}
            className={`${field} mt-2`}
          />
        </div>
        <div>
          <label
            htmlFor="eventLocation"
            className="text-sm text-brand-text-light"
          >
            Location
          </label>
          <input
            id="eventLocation"
            name="eventLocation"
            maxLength={200}
            defaultValue={defaults?.eventLocation ?? ""}
            placeholder="Optional"
            className={`${field} mt-2`}
          />
        </div>
      </div>

      <div>
        <label htmlFor="notes" className="text-sm text-brand-text-light">
          Notes
        </label>
        <textarea
          id="notes"
          name="notes"
          rows={3}
          maxLength={2000}
          defaultValue={defaults?.notes ?? ""}
          className="mt-2 w-full rounded-brand border border-brand-border bg-brand-bg px-4 py-3 outline-none focus:border-brand-primary"
        />
      </div>

      {state.error ? (
        <p role="alert" className="text-sm text-brand-danger">
          {state.error}
        </p>
      ) : null}

      <div>
        <button
          type="submit"
          disabled={pending}
          className="min-h-[52px] rounded-brand bg-brand-primary px-6 py-3 text-white transition-colors hover:bg-brand-accent disabled:opacity-40"
        >
          {pending ? "Saving…" : submitLabel}
        </button>
      </div>
    </form>
  );
}
