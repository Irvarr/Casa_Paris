import type { Metadata } from "next";
import Link from "next/link";

import { PartyForm } from "@/components/parties/party-form";
import { createPartyAction } from "@/lib/parties/actions";

export const metadata: Metadata = {
  title: "New event",
  robots: { index: false },
};

export default function NewPartyPage() {
  return (
    <main className="mx-auto max-w-2xl px-6 py-12">
      <Link
        href="/dashboard"
        className="text-sm text-brand-text-light transition-colors hover:text-brand-accent"
      >
        ← Your events
      </Link>

      <h1 className="mt-4 text-3xl">New event</h1>
      <p className="mt-3 text-brand-text-light">
        You can change any of this later.
      </p>

      <div className="mt-8">
        <PartyForm action={createPartyAction} submitLabel="Create event" />
      </div>
    </main>
  );
}
