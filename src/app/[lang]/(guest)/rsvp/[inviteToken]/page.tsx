import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { RsvpForm } from "@/components/guests/rsvp-form";
import { button } from "@/components/ui";
import { I18nProvider, Link } from "@/i18n/client";
import { fmt } from "@/i18n/define";
import { formatDate } from "@/i18n/format";
import { getI18n } from "@/i18n/server";
import { getInvitationByToken } from "@/lib/guests/queries";
import { getSiteStatus } from "@/lib/sites/queries";

/** Invite tokens are minted continuously and must never be cached. */
export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t.rsvp.title };
}

export default async function RsvpPage({
  params,
}: PageProps<"/[lang]/rsvp/[inviteToken]">) {
  const { locale, t } = await getI18n();
  const { inviteToken } = await params;
  const invitation = await getInvitationByToken(inviteToken);
  if (!invitation) notFound();

  const site = await getSiteStatus(invitation.partyId);
  const when = formatDate(invitation.eventDate, locale, "full");

  return (
    <main className="mx-auto w-full max-w-lg flex-1 px-6 py-14">
      <p className="font-semibold text-brand-accent">
        {t.common[invitation.eventType]}
      </p>
      <h1 className="mt-2 text-4xl sm:text-5xl">{invitation.partyName}</h1>

      <div className="mt-4 text-brand-text-light">
        {when ? <p>{when}</p> : null}
        {invitation.eventLocation ? <p>{invitation.eventLocation}</p> : null}
        {site?.isPublished ? (
          <p className="mt-2">
            <Link href={`/e/${site.slug}?g=${inviteToken}`} className={button.link}>
              {t.rsvp.seeEvent}
            </Link>
          </p>
        ) : null}
      </div>

      <p className="mt-8 text-lg">
        {fmt(t.rsvp.greeting, { name: invitation.fullName })}
      </p>

      <div className="mt-6">
        <I18nProvider locale={locale} messages={{ rsvp: t.rsvp }}>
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
        </I18nProvider>
      </div>
    </main>
  );
}
