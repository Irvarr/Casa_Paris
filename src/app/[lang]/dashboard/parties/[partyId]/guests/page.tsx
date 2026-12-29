import type { Metadata } from "next";

import { PartyHeader } from "@/components/dashboard/party-header";
import { GuestManager } from "@/components/guests/guest-manager";
import { localePath } from "@/i18n/config";
import { fmt, plural } from "@/i18n/define";
import { getMessages } from "@/i18n/messages";
import { getI18n } from "@/i18n/server";
import { requirePartyPage } from "@/lib/auth/require";
import { absoluteUrl } from "@/lib/env";
import { listGuests, summarize } from "@/lib/guests/queries";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t.guests.title };
}

export default async function GuestsPage({
  params,
}: PageProps<"/[lang]/dashboard/parties/[partyId]/guests">) {
  const { party, locale, t } = await requirePartyPage(params);
  const guests = await listGuests(party.id);
  const summary = summarize(guests);

  const stats = [
    { label: t.guests.attending, value: summary.attending, hint: t.guests.attendingHint },
    { label: t.guests.maybe, value: summary.maybe },
    { label: t.guests.noReply, value: summary.pending },
    { label: t.guests.declined, value: summary.no },
  ];

  return (
    <main className="mx-auto max-w-3xl px-6 py-12">
      <PartyHeader party={party} title={t.guests.title}>
        {[
          plural(locale, t.guests.invitations, summary.total),
          fmt(t.guests.sentCount, { count: summary.invited }),
          summary.bounced > 0
            ? fmt(t.guests.undelivered, { count: summary.bounced })
            : null,
        ]
          .filter(Boolean)
          .join(" · ")}
      </PartyHeader>

      <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-5 rounded-card bg-brand-secondary p-6 sm:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.label}>
            <dt className="text-sm text-brand-text-light">{stat.label}</dt>
            <dd className="font-heading text-4xl text-brand-primary">
              {stat.value}
            </dd>
            {stat.hint ? (
              <dd className="text-xs text-brand-text-light">{stat.hint}</dd>
            ) : null}
          </div>
        ))}
      </dl>

      <div className="mt-12">
        <GuestManager
          partyId={party.id}
          partyName={party.name}
          guests={guests}
          rsvpBaseUrl={absoluteUrl(localePath(party.locale, "/rsvp"))}
          whatsappTemplate={getMessages(party.locale).guests.whatsappText}
        />
      </div>
    </main>
  );
}
