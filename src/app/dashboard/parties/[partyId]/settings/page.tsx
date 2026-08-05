import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { DeletePartyButton } from "@/components/parties/delete-party-button";
import { PartyForm } from "@/components/parties/party-form";
import { getSession } from "@/lib/auth/session";
import { updatePartyAction } from "@/lib/parties/actions";
import { getOwnedParty } from "@/lib/parties/queries";

export const metadata: Metadata = {
  title: "Event settings",
  robots: { index: false },
};

export default async function PartySettingsPage({
  params,
}: PageProps<"/dashboard/parties/[partyId]/settings">) {
  const session = await getSession();
  if (!session) redirect("/login");

  const { partyId } = await params;
  const party = await getOwnedParty(partyId, session.id);
  if (!party) notFound();

  return (
    <main className="mx-auto max-w-2xl px-6 py-12">
      <Link
        href={`/dashboard/parties/${party.id}`}
        className="text-sm text-brand-text-light transition-colors hover:text-brand-accent"
      >
        ← {party.name}
      </Link>

      <h1 className="mt-4 text-3xl">Event settings</h1>

      <div className="mt-8">
        <PartyForm
          action={updatePartyAction}
          submitLabel="Save changes"
          partyId={party.id}
          defaults={{
            name: party.name,
            eventType: party.eventType,
            eventDate: party.eventDate,
            eventLocation: party.eventLocation,
            notes: party.notes,
          }}
        />
      </div>

      <div className="mt-12 rounded-brand border border-brand-danger/30 p-6">
        <h2 className="text-lg">Delete this event</h2>
        <p className="mt-2 text-sm text-brand-text-light">
          Removes it from your dashboard along with its court. Guest replies are
          kept rather than destroyed.
        </p>
        <div className="mt-4">
          <DeletePartyButton partyId={party.id} partyName={party.name} />
        </div>
      </div>
    </main>
  );
}
