"use client";

import { useState } from "react";

import { button, card, field, FormError } from "@/components/ui";
import { useMessages } from "@/i18n/client";

interface EmailCaptureProps {
  resultToken: string;
  alreadyCaptured: boolean;
}

export function EmailCapture({
  resultToken,
  alreadyCaptured,
}: EmailCaptureProps) {
  const t = useMessages("quiz");
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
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
      <p role="status" className={`${card} text-center text-brand-primary`}>
        {t.captureDone}
      </p>
    );
  }

  return (
    <form
      onSubmit={submit}
      className={card}
    >
      <h2 className="text-2xl">{t.captureTitle}</h2>
      <p className="mt-2 text-brand-text-light">{t.captureBody}</p>

      <div className="mt-4 flex flex-col gap-3 sm:flex-row">
        <label className="sr-only" htmlFor="email">
          {t.captureEmail}
        </label>
        <input
          id="email"
          type="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          autoComplete="email"
          className={`${field} flex-1`}
        />
        <button
          type="submit"
          disabled={state === "saving"}
          className={`${button.primary} shrink-0`}
        >
          {state === "saving" ? t.captureSending : t.captureSubmit}
        </button>
      </div>

      <label className="mt-4 flex items-start gap-2 text-sm text-brand-text-light">
        <input
          type="checkbox"
          checked={consent}
          onChange={(event) => setConsent(event.target.checked)}
          className="mt-0.5 size-5 accent-brand-primary"
        />
        <span>{t.captureConsent}</span>
      </label>

      {state === "error" ? <FormError>{t.captureError}</FormError> : null}
    </form>
  );
}
