import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { getSession } from "@/lib/auth/session";
import {
  listChecklistTasks,
  summarizeChecklist,
} from "@/lib/checklists/queries";
import { listGuests, summarize } from "@/lib/guests/queries";
import { getOwnedParty, listCourtMembers } from "@/lib/parties/queries";

export const metadata: Metadata = {
  title: "Event",
  robots: { index: false },
};

const eventTypeLabels: Record<string, string> = {
  wedding: "Wedding",
  quinceanera: "Quinceañera",
};

function daysUntil(eventDate: string | null): string | null {
  if (!eventDate) return null;
  const target = new Date(`${eventDate}T00:00:00`);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const days = Math.round((target.getTime() - today.getTime()) / 86_400_000);
  if (days < 0) return "This event has passed";
  if (days === 0) return "Today!";
  if (days === 1) return "Tomorrow";
  return `${days} days to go`;
}

export default async function PartyPage({
  params,
}: PageProps<"/dashboard/parties/[partyId]">) {
  const session = await getSession();
  if (!session) redirect("/login");

  const { partyId } = await params;
  const party = await getOwnedParty(partyId, session.id);
  if (!party) notFound();

  const [court, guests, tasks] = await Promise.all([
    listCourtMembers(party.id),
    listGuests(party.id),
    listChecklistTasks(party.id),
  ]);
  const rsvp = summarize(guests);
  const progress = summarizeChecklist(tasks);
  const countdown = daysUntil(party.eventDate);

  return (
    <main className="mx-auto max-w-4xl px-6 py-12">
      <Link
        href="/dashboard"
        className="text-sm text-brand-text-light transition-colors hover:text-brand-accent"
      >
        ← Your events
      </Link>

      <p className="mt-4 text-sm uppercase tracking-widest text-brand-text-light">
        {eventTypeLabels[party.eventType] ?? party.eventType}
      </p>
      <h1 className="mt-2 text-4xl">{party.name}</h1>

      <div className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-brand-text-light">
        {party.eventDate ? (
          <span>
            {new Date(`${party.eventDate}T00:00:00`).toLocaleDateString(
              "en-US",
              { weekday: "long", month: "long", day: "numeric", year: "numeric" },
            )}
          </span>
        ) : (
          <span>Date not set</span>
        )}
        {party.eventLocation ? <span>{party.eventLocation}</span> : null}
        {countdown ? <span>{countdown}</span> : null}
      </div>

      <ul className="mt-10 grid gap-4 sm:grid-cols-2">
        <li className="rounded-brand border border-brand-border bg-brand-surface p-6">
          <h2 className="text-xl">Court</h2>
          <p className="mt-2 text-brand-text-light">
            {court.length === 0
              ? "No one added yet."
              : `${court.length} ${court.length === 1 ? "member" : "members"}`}
          </p>
          <Link
            href={`/dashboard/parties/${party.id}/court`}
            className="mt-4 inline-block text-brand-accent underline underline-offset-4"
          >
            Manage court
          </Link>
        </li>

        <li className="rounded-brand border border-brand-border bg-brand-surface p-6">
          <h2 className="text-xl">Guests &amp; RSVPs</h2>
          <p className="mt-2 text-brand-text-light">
            {rsvp.total === 0
              ? "No guests yet."
              : `${rsvp.attending} attending · ${rsvp.pending} awaiting reply`}
          </p>
          <Link
            href={`/dashboard/parties/${party.id}/guests`}
            className="mt-4 inline-block text-brand-accent underline underline-offset-4"
          >
            Manage guests
          </Link>
        </li>

        <li className="rounded-brand border border-brand-border bg-brand-surface p-6">
          <h2 className="text-xl">Checklist</h2>
          <p className="mt-2 text-brand-text-light">
            {progress.total === 0
              ? "No tasks yet."
              : `${progress.complete} of ${progress.total} done${
                  progress.overdue > 0 ? ` · ${progress.overdue} overdue` : ""
                }`}
          </p>
          <Link
            href={`/dashboard/parties/${party.id}/checklist`}
            className="mt-4 inline-block text-brand-accent underline underline-offset-4"
          >
            Open checklist
          </Link>
        </li>

        <li className="rounded-brand border border-brand-border bg-brand-surface p-6">
          <h2 className="text-xl">Settings</h2>
          <p className="mt-2 text-brand-text-light">
            Rename, change the date, or delete this event.
          </p>
          <Link
            href={`/dashboard/parties/${party.id}/settings`}
            className="mt-4 inline-block text-brand-accent underline underline-offset-4"
          >
            Edit details
          </Link>
        </li>
      </ul>

      {party.notes ? (
        <div className="mt-8 rounded-brand border border-brand-border p-6">
          <h2 className="text-lg">Notes</h2>
          <p className="mt-2 whitespace-pre-wrap text-brand-text-light">
            {party.notes}
          </p>
        </div>
      ) : null}
    </main>
  );
}
