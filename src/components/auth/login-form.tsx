"use client";

import Link from "next/link";
import { useActionState } from "react";

import { requestLoginAction, type LoginState } from "@/lib/auth/actions";

const initialState: LoginState = {};

export function LoginForm() {
  const [state, action, pending] = useActionState(
    requestLoginAction,
    initialState,
  );

  return (
    <form action={action} className="flex flex-col gap-3">
      <label htmlFor="email" className="text-sm text-brand-text-light">
        Email address
      </label>
      <input
        id="email"
        name="email"
        type="email"
        required
        autoComplete="email"
        placeholder="you@example.com"
        className="min-h-[52px] rounded-brand border border-brand-border bg-brand-bg px-4 py-3 outline-none focus:border-brand-primary"
      />

      <button
        type="submit"
        disabled={pending}
        className="min-h-[52px] rounded-brand bg-brand-primary px-6 py-3 text-white transition-colors hover:bg-brand-accent disabled:opacity-40"
      >
        {pending ? "Sending…" : "Email me a link"}
      </button>

      {state.error ? (
        <p role="alert" className="text-sm text-brand-danger">
          {state.error}
        </p>
      ) : null}

      {state.devLink ? (
        <div className="rounded-brand border border-brand-warning/40 bg-brand-secondary p-4 text-sm">
          <p className="font-semibold">Email isn&rsquo;t configured</p>
          <p className="mt-1 text-brand-text-light">
            Set <code>RESEND_API_KEY</code> to send real emails. For now, use
            this link:
          </p>
          <Link
            href={state.devLink}
            className="mt-2 block break-all text-brand-accent underline"
          >
            {state.devLink}
          </Link>
        </div>
      ) : null}
    </form>
  );
}
