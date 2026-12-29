"use client";

import { useActionState } from "react";

import { button, field, Field, FormError } from "@/components/ui";
import { useMessages } from "@/i18n/client";
import { requestLoginAction, type LoginState } from "@/lib/auth/actions";

export function LoginForm({ next }: { next: string | null }) {
  const t = useMessages("auth");
  const [state, action, pending] = useActionState<LoginState, FormData>(
    requestLoginAction,
    {},
  );

  return (
    <form action={action} className="flex flex-col gap-4">
      {next ? <input type="hidden" name="next" value={next} /> : null}
      <Field id="email" label={t.email}>
        <input
          id="email"
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder={t.emailPlaceholder}
          className={field}
        />
      </Field>

      <button type="submit" disabled={pending} className={button.primary}>
        {pending ? t.sending : t.submit}
      </button>

      <FormError>{state.error}</FormError>

      {state.devLink ? (
        <div className="rounded-brand border border-brand-warning/40 bg-brand-secondary p-4 text-sm">
          <p className="font-semibold">{t.devTitle}</p>
          <p className="mt-1 text-brand-text-light">{t.devBody}</p>
          <a href={state.devLink} className={`${button.link} mt-2 block break-all`}>
            {state.devLink}
          </a>
        </div>
      ) : null}
    </form>
  );
}
