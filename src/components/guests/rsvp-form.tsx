"use client";

import { useActionState, useState } from "react";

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

const field =
  "min-h-[52px] w-full rounded-brand border border-brand-border bg-brand-bg px-4 py-3 outline-none focus:border-brand-primary";

const choices = [
  { value: "yes", label: "Yes, I'll be there" },
  { value: "maybe", label: "Maybe" },
  { value: "no", label: "Sorry, I can't" },
] as const;

export function RsvpForm({
  inviteToken,
  maxPlusOnes,
  current,
}: RsvpFormProps) {
  const [state, formAction, pending] = useActionState<RsvpState, FormData>(
    submitRsvpAction,
    {},
  );
  const [status, setStatus] = useState<string>(
    current.rsvpStatus === "pending" ? "" : current.rsvpStatus,
  );

  // Plus-ones only make sense on a yes, and only when the host allowed some.
  const showPlusOnes = status === "yes" && maxPlusOnes > 0;

  return (
    <form action={formAction} className="flex flex-col gap-6">
      <input type="hidden" name="inviteToken" value={inviteToken} />

      <fieldset>
        <legend className="sr-only">Will you attend?</legend>
        <div className="flex flex-col gap-3">
          {choices.map((choice) => (
            <label
              key={choice.value}
              className="flex min-h-[52px] cursor-pointer items-center gap-3 rounded-brand border border-brand-border bg-brand-bg px-4 py-3 has-checked:border-brand-primary has-checked:bg-brand-secondary"
            >
              <input
                type="radio"
                name="rsvpStatus"
                value={choice.value}
                required
                checked={status === choice.value}
                onChange={(event) => setStatus(event.target.value)}
              />
              {choice.label}
            </label>
          ))}
        </div>
      </fieldset>

      {showPlusOnes ? (
        <div className="flex flex-col gap-4 rounded-brand border border-brand-border bg-brand-surface p-5">
          <div>
            <label
              htmlFor="plusOnesCount"
              className="text-sm text-brand-text-light"
            >
              Bringing anyone? (up to {maxPlusOnes})
            </label>
            <select
              id="plusOnesCount"
              name="plusOnesCount"
              defaultValue={String(current.plusOnesCount)}
              className={`${field} mt-2`}
            >
              {Array.from({ length: maxPlusOnes + 1 }, (_, i) => (
                <option key={i} value={i}>
                  {i === 0 ? "Just me" : `${i} guest${i === 1 ? "" : "s"}`}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="plusOneNames"
              className="text-sm text-brand-text-light"
            >
              Their names (optional)
            </label>
            <input
              id="plusOneNames"
              name="plusOneNames"
              maxLength={500}
              defaultValue={current.plusOneNames.join(", ")}
              placeholder="Separate with commas"
              className={`${field} mt-2`}
            />
          </div>
        </div>
      ) : null}

      {status && status !== "no" ? (
        <div>
          <label
            htmlFor="dietaryNotes"
            className="text-sm text-brand-text-light"
          >
            Dietary needs or allergies (optional)
          </label>
          <input
            id="dietaryNotes"
            name="dietaryNotes"
            maxLength={500}
            defaultValue={current.dietaryNotes ?? ""}
            className={`${field} mt-2`}
          />
        </div>
      ) : null}

      <div>
        <label htmlFor="message" className="text-sm text-brand-text-light">
          A note (optional)
        </label>
        <textarea
          id="message"
          name="message"
          rows={3}
          maxLength={1000}
          defaultValue={current.message ?? ""}
          className="mt-2 w-full rounded-brand border border-brand-border bg-brand-bg px-4 py-3 outline-none focus:border-brand-primary"
        />
      </div>

      {state.error ? (
        <p role="alert" className="text-sm text-brand-danger">
          {state.error}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={pending}
        className="min-h-[52px] rounded-brand bg-brand-primary px-6 py-3 text-white transition-colors hover:bg-brand-accent disabled:opacity-40"
      >
        {pending
          ? "Sending…"
          : current.rsvpStatus === "pending"
            ? "Send my RSVP"
            : "Update my RSVP"}
      </button>
    </form>
  );
}
