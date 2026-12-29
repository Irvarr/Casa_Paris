"use client";

import { useActionState } from "react";

import { button, field, Field, FormError } from "@/components/ui";
import { useMessages } from "@/i18n/client";
import { enterPasscodeAction, type PasscodeState } from "@/lib/sites/actions";

export function PasscodeGate({ slug }: { slug: string }) {
  const t = useMessages("event");
  const [state, action, pending] = useActionState<PasscodeState, FormData>(
    enterPasscodeAction,
    {},
  );
  return (
    <form action={action} className="mt-8 flex flex-col gap-4 text-left">
      <input type="hidden" name="slug" value={slug} />
      <Field id="passcode" label={t.passcodeLabel}>
        <input
          id="passcode"
          name="passcode"
          required
          maxLength={40}
          autoComplete="off"
          autoCapitalize="none"
          className={field}
        />
      </Field>
      <FormError>{state.error}</FormError>
      <button type="submit" disabled={pending} className={button.accent}>
        {t.passcodeSubmit}
      </button>
    </form>
  );
}
