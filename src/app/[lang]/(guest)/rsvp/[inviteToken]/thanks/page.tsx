import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { button } from "@/components/ui";
import { Link } from "@/i18n/client";
import { fmt } from "@/i18n/define";
import { getI18n } from "@/i18n/server";
import { getInvitationByToken } from "@/lib/guests/queries";
import { getSiteStatus } from "@/lib/sites/queries";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t.rsvp.thanksTitle };
}

export default async function RsvpThanksPage({
  params,
}: PageProps<"/[lang]/rsvp/[inviteToken]/thanks">) {
  const { t } = await getI18n();
  const { inviteToken } = await params;
  const invitation = await getInvitationByToken(inviteToken);
  if (!invitation) notFound();

  const site = await getSiteStatus(invitation.partyId);

  const copy = {
    yes: [t.rsvp.headYes, t.rsvp.bodyYes],
    maybe: [t.rsvp.headMaybe, t.rsvp.bodyMaybe],
    no: [t.rsvp.headNo, t.rsvp.bodyNo],
    pending: [t.rsvp.thanksTitle, t.rsvp.bodyDefault],
  }[invitation.rsvpStatus];

  return (
    <main className="mx-auto flex w-full max-w-lg flex-1 flex-col justify-center px-6 py-20 text-center">
      <h1 className="text-4xl sm:text-5xl">{copy[0]}</h1>
      <p className="mt-4 text-lg text-brand-text-light">{copy[1]}</p>

      {invitation.rsvpStatus === "yes" && invitation.plusOnesCount > 0 ? (
        <p className="mt-4 text-brand-text-light">
          {fmt(t.rsvp.headcount, { count: invitation.plusOnesCount + 1 })}
        </p>
      ) : null}

      {site?.isPublished && invitation.rsvpStatus !== "no" ? (
        <p className="mt-10">
          <Link href={`/e/${site.slug}?g=${inviteToken}`} className={button.primary}>
            {t.rsvp.seeEvent}
          </Link>
        </p>
      ) : null}

      <p className="mt-8">
        <Link href={`/rsvp/${inviteToken}`} className={button.link}>
          {t.rsvp.change}
        </Link>
      </p>
    </main>
  );
}
