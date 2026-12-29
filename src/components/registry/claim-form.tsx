"use client";

import { useActionState } from "react";

import { button, field, Field, FormError } from "@/components/ui";
import { useMessages } from "@/i18n/client";
import { claimAction, type SponsorState } from "@/lib/registry/sponsor-actions";

export function ClaimForm({
  token,
  itemId,
  kind,
  remaining,
  defaultName,
}: {
  token: string;
  itemId: string;
  kind: "product" | "link" | "in_person";
  remaining: number;
  defaultName: string;
}) {
  const t = useMessages("sponsor");
  const common = useMessages("common");
  const [state, action, pending] = useActionState<SponsorState, FormData>(
    claimAction,
    {},
  );
  const note =
    kind === "in_person" ? t.personNote : kind === "link" ? t.linkNote : t.holdNote;

  return (
    <form action={action} className="flex flex-col gap-5">
      <input type="hidden" name="token" value={token} />
      <input type="hidden" name="itemId" value={itemId} />

      <Field id="sponsorName" label={t.name}>
        <input
          id="sponsorName"
          name="sponsorName"
          required
          maxLength={120}
          autoComplete="name"
          defaultValue={defaultName}
          placeholder={t.namePlaceholder}
          className={field}
        />
      </Field>
      <Field
        id="sponsorEmail"
        label={`${t.email} (${common.optional.toLowerCase()})`}
        hint={t.emailHint}
      >
        <input
          id="sponsorEmail"
          name="sponsorEmail"
          type="email"
          autoComplete="email"
          className={field}
        />
      </Field>
      {remaining > 1 && kind !== "in_person" ? (
        <Field id="quantity" label={t.howMany}>
          <input
            id="quantity"
            name="quantity"
            type="number"
            min={1}
            max={remaining}
            defaultValue={1}
            className={field}
          />
        </Field>
      ) : null}
      <Field id="message" label={`${t.message} (${common.optional.toLowerCase()})`}>
        <textarea
          id="message"
          name="message"
          rows={3}
          maxLength={1000}
          className={field}
        />
      </Field>

      <FormError>{state.error}</FormError>
      <button type="submit" disabled={pending} className={button.accent}>
        {pending
          ? t.submitting
          : kind === "in_person"
            ? t.submitPerson
            : t.submitShop}
      </button>
      <p className="text-sm text-brand-text-light">{note}</p>
    </form>
  );
}
