"use client";

import { useActionState } from "react";

import { button, field, Field, FormError, FormSuccess } from "@/components/ui";
import { useMessages } from "@/i18n/client";
import type { ActionState } from "@/lib/parties/actions";
import {
  addSponsorshipItemsAction,
  saveRegistrySettingsAction,
} from "@/lib/registry/actions";

export function RegistrySettings({
  partyId,
  message,
  deliveryNote,
}: {
  partyId: string;
  message: string | null;
  deliveryNote: string | null;
}) {
  const t = useMessages("registry");
  const common = useMessages("common");
  const [state, action, pending] = useActionState<ActionState, FormData>(
    saveRegistrySettingsAction,
    {},
  );
  return (
    <form action={action} className="flex flex-col gap-5">
      <input type="hidden" name="partyId" value={partyId} />
      <Field id="message" label={t.message} hint={t.messageHint}>
        <textarea
          id="message"
          name="message"
          rows={3}
          maxLength={1000}
          defaultValue={message ?? ""}
          className={field}
        />
      </Field>
      <Field id="deliveryNote" label={t.delivery} hint={t.deliveryHint}>
        <textarea
          id="deliveryNote"
          name="deliveryNote"
          rows={2}
          maxLength={600}
          defaultValue={deliveryNote ?? ""}
          className={field}
        />
      </Field>
      <FormError>{state.error}</FormError>
      {state.ok ? <FormSuccess>{common.saved}</FormSuccess> : null}
      <div>
        <button type="submit" disabled={pending} className={button.primary}>
          {pending ? common.saving : common.save}
        </button>
      </div>
    </form>
  );
}

export function SponsorshipPicker({
  partyId,
  options,
}: {
  partyId: string;
  options: { key: string; label: string; sponsors: string[] }[];
}) {
  const t = useMessages("registry");
  const [state, action, pending] = useActionState<ActionState, FormData>(
    addSponsorshipItemsAction,
    {},
  );
  if (options.length === 0) {
    return <p className="text-brand-text-light">{t.startAll}</p>;
  }

  return (
    <form action={action} className="flex flex-col gap-5">
      <input type="hidden" name="partyId" value={partyId} />
      <ul className="grid gap-x-6 sm:grid-cols-2">
        {options.map((option) => (
          <li key={option.key}>
            <label className="flex min-h-12 cursor-pointer items-center gap-3 py-1.5">
              <input
                type="checkbox"
                name="sponsorship"
                value={option.key}
                defaultChecked={option.sponsors.length > 0}
                className="size-5 shrink-0 accent-brand-primary"
              />
              <span>
                {option.label}
                {option.sponsors.length > 0 ? (
                  <span className="block text-sm text-brand-text-light">
                    {option.sponsors.join(", ")}
                  </span>
                ) : null}
              </span>
            </label>
          </li>
        ))}
      </ul>
      <FormError>{state.error}</FormError>
      <div>
        <button type="submit" disabled={pending} className={button.primary}>
          {t.startSubmit}
        </button>
      </div>
    </form>
  );
}
