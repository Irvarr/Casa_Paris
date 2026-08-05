import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { getSession } from "@/lib/auth/session";
import { listParties } from "@/lib/parties/queries";

export const metadata: Metadata = {
  title: "Your events",
  robots: { index: false },
};

const eventTypeLabels: Record<string, string> = {
  wedding: "Wedding",
  quinceanera: "Quinceañera",
};

function formatDate(value: string | null): string {
  if (!value) return "Date not set";
  return new Date(`${value}T00:00:00`).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

export default async function DashboardPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  const parties = await listParties(session.id);

  return (
    <main className="mx-auto max-w-5xl px-6 py-12">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl">Your events</h1>
        <Link
          href="/dashboard/parties/new"
          className="rounded-brand bg-brand-primary px-5 py-3 text-white transition-colors hover:bg-brand-accent"
        >
          New event
        </Link>
      </div>

      {parties.length === 0 ? (
        <div className="mt-10 rounded-brand border border-brand-border bg-brand-surface p-10 text-center">
          <h2 className="text-xl">Nothing here yet</h2>
          <p className="mx-auto mt-2 max-w-md text-brand-text-light">
            Create your first event to start building a court, tracking RSVPs,
            and working through your checklist.
          </p>
          <Link
            href="/dashboard/parties/new"
            className="mt-6 inline-block rounded-brand bg-brand-primary px-6 py-3 text-white transition-colors hover:bg-brand-accent"
          >
            Create an event
          </Link>
        </div>
      ) : (
        <ul className="mt-10 grid gap-4 sm:grid-cols-2">
          {parties.map((party) => (
            <li key={party.id}>
              <Link
                href={`/dashboard/parties/${party.id}`}
                className="block h-full rounded-brand border border-brand-border bg-brand-surface p-6 transition-colors hover:border-brand-primary"
              >
                <p className="text-sm uppercase tracking-widest text-brand-text-light">
                  {eventTypeLabels[party.eventType] ?? party.eventType}
                </p>
                <h2 className="mt-2 text-xl">{party.name}</h2>
                <p className="mt-2 text-brand-text-light">
                  {formatDate(party.eventDate)}
                </p>
                <p className="mt-4 text-sm text-brand-text-light">
                  {party.courtCount}{" "}
                  {party.courtCount === 1 ? "court member" : "court members"}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
