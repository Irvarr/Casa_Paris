import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { GuestManager } from "@/components/guests/guest-manager";
import { getSession } from "@/lib/auth/session";
import { absoluteUrl } from "@/lib/env";
import { listGuests, summarize } from "@/lib/guests/queries";
import { getOwnedParty } from "@/lib/parties/queries";

export const metadata: Metadata = {
  title: "Guests",
  robots: { index: false },
};

export default async function GuestsPage({
  params,
}: PageProps<"/dashboard/parties/[partyId]/guests">) {
  const session = await getSession();
  if (!session) redirect("/login");

  const { partyId } = await params;
  const party = await getOwnedParty(partyId, session.id);
  if (!party) notFound();

  const guests = await listGuests(party.id);
  const summary = summarize(guests);

  const stats = [
    { label: "Attending", value: summary.attending, hint: "including plus-ones" },
    { label: "Declined", value: summary.no },
    { label: "Maybe", value: summary.maybe },
    { label: "No reply", value: summary.pending },
  ];

  return (
    <main className="mx-auto max-w-3xl px-6 py-12">
      <Link
        href={`/dashboard/parties/${party.id}`}
        className="text-sm text-brand-text-light transition-colors hover:text-brand-accent"
      >
        ← {party.name}
      </Link>

      <h1 className="mt-4 text-3xl">Guests &amp; RSVPs</h1>
      <p className="mt-3 text-brand-text-light">
        {summary.total} {summary.total === 1 ? "invitation" : "invitations"} ·{" "}
        {summary.invited} sent
        {summary.bounced > 0 ? ` · ${summary.bounced} undelivered` : ""}
      </p>

      <dl className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="rounded-brand border border-brand-border bg-brand-surface p-4"
          >
            <dt className="text-sm text-brand-text-light">{stat.label}</dt>
            <dd className="mt-1 text-3xl">{stat.value}</dd>
            {stat.hint ? (
              <p className="mt-1 text-xs text-brand-text-light">{stat.hint}</p>
            ) : null}
          </div>
        ))}
      </dl>

      <div className="mt-12">
        <GuestManager
          partyId={party.id}
          guests={guests}
          rsvpBaseUrl={absoluteUrl("/rsvp")}
        />
      </div>
    </main>
  );
}
