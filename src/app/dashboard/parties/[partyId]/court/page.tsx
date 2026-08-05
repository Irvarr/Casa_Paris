import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { CourtList } from "@/components/parties/court-list";
import { CourtMemberForm } from "@/components/parties/court-member-form";
import { getSession } from "@/lib/auth/session";
import { addCourtMemberAction } from "@/lib/parties/actions";
import {
  getOwnedParty,
  listCourtMembers,
  listRoles,
  listSponsorships,
} from "@/lib/parties/queries";

export const metadata: Metadata = {
  title: "Court",
  robots: { index: false },
};

export default async function CourtPage({
  params,
}: PageProps<"/dashboard/parties/[partyId]/court">) {
  const session = await getSession();
  if (!session) redirect("/login");

  const { partyId } = await params;
  const party = await getOwnedParty(partyId, session.id);
  if (!party) notFound();

  // Roles and sponsorships are per event type, so a quinceañera never offers
  // "best man" and a wedding never offers "última muñeca".
  const [members, roles, sponsorships] = await Promise.all([
    listCourtMembers(party.id),
    listRoles(party.eventType),
    listSponsorships(party.eventType),
  ]);

  return (
    <main className="mx-auto max-w-3xl px-6 py-12">
      <Link
        href={`/dashboard/parties/${party.id}`}
        className="text-sm text-brand-text-light transition-colors hover:text-brand-accent"
      >
        ← {party.name}
      </Link>

      <h1 className="mt-4 text-3xl">
        {party.eventType === "quinceanera" ? "Corte de honor" : "Wedding party"}
      </h1>
      <p className="mt-3 text-brand-text-light">
        Add everyone standing with you, and track who&rsquo;s sponsoring what.
      </p>

      <div className="mt-10">
        <CourtList
          partyId={party.id}
          members={members}
          roles={roles}
          sponsorships={sponsorships}
        />
      </div>

      <section className="mt-12 rounded-brand border border-brand-border p-6">
        <h2 className="text-xl">Add someone</h2>
        <div className="mt-6">
          <CourtMemberForm
            action={addCourtMemberAction}
            partyId={party.id}
            roles={roles}
            sponsorships={sponsorships}
            submitLabel="Add to court"
          />
        </div>
      </section>
    </main>
  );
}
