import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { RsvpForm } from "@/components/guests/rsvp-form";
import { getInvitationByToken } from "@/lib/guests/queries";

/** Invite tokens are minted continuously and must never be cached. */
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "RSVP",
  // A private invitation should not end up in search results.
  robots: { index: false, follow: false },
};

function formatDate(value: string | null): string | null {
  if (!value) return null;
  return new Date(`${value}T00:00:00`).toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

export default async function RsvpPage({
  params,
}: PageProps<"/rsvp/[inviteToken]">) {
  const { inviteToken } = await params;
  const invitation = await getInvitationByToken(inviteToken);
  if (!invitation) notFound();

  const when = formatDate(invitation.eventDate);

  return (
    <main className="mx-auto w-full max-w-lg flex-1 px-6 py-16">
      <p className="text-sm uppercase tracking-[0.2em] text-brand-text-light">
        {invitation.eventType === "quinceanera" ? "Quinceañera" : "Wedding"}
      </p>
      <h1 className="mt-3 text-4xl leading-tight">{invitation.partyName}</h1>

      <div className="mt-4 text-brand-text-light">
        {when ? <p>{when}</p> : null}
        {invitation.eventLocation ? <p>{invitation.eventLocation}</p> : null}
      </div>

      <p className="mt-8 text-lg">
        Hi {invitation.fullName} — can you make it?
      </p>

      <div className="mt-6">
        <RsvpForm
          inviteToken={inviteToken}
          maxPlusOnes={invitation.maxPlusOnes}
          current={{
            rsvpStatus: invitation.rsvpStatus,
            plusOnesCount: invitation.plusOnesCount,
            plusOneNames: invitation.plusOneNames,
            dietaryNotes: invitation.dietaryNotes,
            message: invitation.message,
          }}
        />
      </div>
    </main>
  );
}
