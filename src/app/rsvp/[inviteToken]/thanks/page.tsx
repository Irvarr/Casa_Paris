import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { getInvitationByToken } from "@/lib/guests/queries";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Thank you",
  robots: { index: false, follow: false },
};

const confirmations: Record<string, string> = {
  yes: "We can't wait to celebrate with you.",
  maybe: "Thanks for letting us know — just update this page when you're sure.",
  no: "Thank you for letting us know. You'll be missed.",
};

export default async function RsvpThanksPage({
  params,
}: PageProps<"/rsvp/[inviteToken]/thanks">) {
  const { inviteToken } = await params;
  const invitation = await getInvitationByToken(inviteToken);
  if (!invitation) notFound();

  const headline =
    invitation.rsvpStatus === "yes"
      ? "You're on the list"
      : invitation.rsvpStatus === "maybe"
        ? "Marked as maybe"
        : "RSVP received";

  return (
    <main className="mx-auto flex w-full max-w-lg flex-1 flex-col justify-center px-6 py-20 text-center">
      <h1 className="text-4xl">{headline}</h1>
      <p className="mt-4 text-brand-text-light">
        {confirmations[invitation.rsvpStatus] ?? "Thanks for replying."}
      </p>

      {invitation.rsvpStatus === "yes" && invitation.plusOnesCount > 0 ? (
        <p className="mt-4 text-brand-text-light">
          We&rsquo;ve got you down for {invitation.plusOnesCount + 1} altogether.
        </p>
      ) : null}

      <p className="mt-10">
        <Link
          href={`/rsvp/${inviteToken}`}
          className="text-brand-accent underline underline-offset-4"
        >
          Change my answer
        </Link>
      </p>
    </main>
  );
}
