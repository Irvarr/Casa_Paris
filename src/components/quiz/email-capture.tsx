"use client";

import { useState } from "react";

interface EmailCaptureProps {
  resultToken: string;
  alreadyCaptured: boolean;
}

export function EmailCapture({
  resultToken,
  alreadyCaptured,
}: EmailCaptureProps) {
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(true);
  const [state, setState] = useState<"idle" | "saving" | "done" | "error">(
    alreadyCaptured ? "done" : "idle",
  );

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setState("saving");

    try {
      const response = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, resultToken, consent }),
      });
      setState(response.ok ? "done" : "error");
    } catch {
      setState("error");
    }
  }

  if (state === "done") {
    return (
      <div className="rounded-brand border border-brand-border bg-brand-secondary p-6 text-center">
        <p className="text-brand-accent">
          You&rsquo;re on the list — we&rsquo;ll be in touch.
        </p>
      </div>
    );
  }

  return (
    <form
      onSubmit={submit}
      className="rounded-brand border border-brand-border bg-brand-surface p-6"
    >
      <h2 className="text-xl">Want this saved?</h2>
      <p className="mt-2 text-sm text-brand-text-light">
        We&rsquo;ll email you your result along with pieces we think you&rsquo;ll
        love.
      </p>

      <div className="mt-4 flex flex-col gap-3 sm:flex-row">
        <label className="sr-only" htmlFor="email">
          Email address
        </label>
        <input
          id="email"
          type="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="you@example.com"
          autoComplete="email"
          className="min-h-[52px] flex-1 rounded-brand border border-brand-border bg-brand-bg px-4 py-3 outline-none focus:border-brand-primary"
        />
        <button
          type="submit"
          disabled={state === "saving"}
          className="min-h-[52px] rounded-brand bg-brand-primary px-6 py-3 text-white transition-colors hover:bg-brand-accent disabled:opacity-40"
        >
          {state === "saving" ? "Sending…" : "Send it to me"}
        </button>
      </div>

      <label className="mt-4 flex items-start gap-2 text-sm text-brand-text-light">
        <input
          type="checkbox"
          checked={consent}
          onChange={(event) => setConsent(event.target.checked)}
          className="mt-1"
        />
        <span>Yes, send me occasional emails from Casa Paris.</span>
      </label>

      {state === "error" ? (
        <p role="alert" className="mt-3 text-sm text-brand-danger">
          Something went wrong. Please try again.
        </p>
      ) : null}
    </form>
  );
}
