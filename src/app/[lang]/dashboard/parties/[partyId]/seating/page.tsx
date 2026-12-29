import type { Metadata } from "next";

import { PartyHeader } from "@/components/dashboard/party-header";
import { PrintButton, SeatingPlanner } from "@/components/seating/seating-planner";
import { button, EmptyState } from "@/components/ui";
import { I18nProvider, Link } from "@/i18n/client";
import { getI18n } from "@/i18n/server";
import { requirePartyPage } from "@/lib/auth/require";
import { chairs, planSeating } from "@/lib/seating/plan";
import { listSeating } from "@/lib/seating/queries";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t.seating.title };
}

export default async function SeatingPage({
  params,
}: PageProps<"/[lang]/dashboard/parties/[partyId]/seating">) {
  const { party, locale, t } = await requirePartyPage(params);
  const { tables, guests } = await listSeating(party.id);
  const plan = planSeating(tables, guests);
  const capacity = tables.reduce((sum, table) => sum + table.capacity, 0);

  const stats = [
    { label: t.seating.needed, value: plan.chairsNeeded },
    { label: t.seating.chairs, value: capacity },
    { label: t.seating.seated, value: plan.seated },
    { label: t.seating.waiting, value: plan.chairsNeeded - plan.seated },
  ];

  const byName = plan.tables
    .flatMap((table) => table.guests.map((guest) => ({ guest, table: table.name })))
    .sort((a, b) => a.guest.fullName.localeCompare(b.guest.fullName, locale));

  return (
    <I18nProvider locale={locale} messages={{ seating: t.seating }}>
      <main className="mx-auto max-w-4xl px-6 py-12">
        <PartyHeader party={party} title={t.seating.title}>
          {t.seating.intro}
        </PartyHeader>

        {guests.length === 0 ? (
          <div className="mt-10">
            <EmptyState>
              <p>{t.seating.noGuests}</p>
              <Link
                href={`/dashboard/parties/${party.id}/guests`}
                className={`${button.primary} mt-5`}
              >
                {t.seating.goGuests}
              </Link>
            </EmptyState>
          </div>
        ) : (
          <>
            <dl className="no-print mt-8 grid grid-cols-2 gap-x-6 gap-y-5 rounded-card bg-brand-secondary p-6 sm:grid-cols-4">
              {stats.map((stat) => (
                <div key={stat.label}>
                  <dt className="text-sm text-brand-text-light">{stat.label}</dt>
                  <dd className="font-heading text-4xl text-brand-primary">
                    {stat.value}
                  </dd>
                </div>
              ))}
            </dl>

            <div className="mt-10">
              <SeatingPlanner
                partyId={party.id}
                tables={plan.tables}
                unseated={plan.unseated}
              />
            </div>

            {plan.seated > 0 ? (
              <div className="no-print mt-8">
                <PrintButton />
              </div>
            ) : null}

            <div className="hidden print:block">
              <h1 className="text-3xl">{party.name}</h1>
              <h2 className="mt-6 text-2xl">{t.seating.printByName}</h2>
              <ul className="mt-3 columns-2 gap-10">
                {byName.map(({ guest, table }) => (
                  <li key={guest.id} className="flex justify-between gap-4 py-0.5">
                    <span>
                      {guest.fullName}
                      {chairs(guest) > 1 ? ` +${chairs(guest) - 1}` : ""}
                    </span>
                    <span>{table}</span>
                  </li>
                ))}
              </ul>
              <h2 className="mt-8 text-2xl break-before-page">
                {t.seating.printByTable}
              </h2>
              <div className="mt-3 grid grid-cols-2 gap-6">
                {plan.tables.map((table) => (
                  <div key={table.id} className="break-inside-avoid">
                    <h3 className="text-xl">{table.name}</h3>
                    <ul>
                      {table.guests.map((guest) => (
                        <li key={guest.id}>
                          {[guest.fullName, ...guest.plusOneNames].join(", ")}
                          {guest.dietaryNotes ? ` (${guest.dietaryNotes})` : ""}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </main>
    </I18nProvider>
  );
}
