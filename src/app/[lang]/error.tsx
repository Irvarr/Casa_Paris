"use client";

import { button } from "@/components/ui";
import { useMessages } from "@/i18n/client";

export default function ErrorPage({ reset }: { reset: () => void }) {
  const t = useMessages("common");
  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col justify-center px-6 py-24 text-center">
      <h1 className="text-4xl">{t.errorTitle}</h1>
      <p className="mt-4 text-brand-text-light">{t.errorBody}</p>
      <p className="mt-8">
        <button type="button" onClick={reset} className={button.primary}>
          {t.tryAgain}
        </button>
      </p>
    </main>
  );
}
