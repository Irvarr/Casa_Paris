import type { Metadata } from "next";

import { button, card, EmptyState } from "@/components/ui";
import { Link } from "@/i18n/client";
import { plural } from "@/i18n/define";
import { formatDate } from "@/i18n/format";
import { getI18n } from "@/i18n/server";
import { requireUser } from "@/lib/auth/require";
import { listParties } from "@/lib/parties/queries";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t.party.yourEvents };
}

export default async function DashboardPage() {
  const { user, locale, t } = await requireUser();
  const parties = await listParties(user.id);

  return (
    <main className="mx-auto max-w-5xl px-6 py-12">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-4xl">{t.party.yourEvents}</h1>
        {parties.length > 0 ? (
          <Link href="/dashboard/parties/new" className={button.primary}>
            {t.party.newEvent}
          </Link>
        ) : null}
      </div>

      {parties.length === 0 ? (
        <div className="mt-10">
          <EmptyState title={t.party.nothingYet}>
            <p className="mx-auto max-w-md">{t.party.nothingYetBody}</p>
            <Link
              href="/dashboard/parties/new"
              className={`${button.primary} mt-6`}
            >
              {t.party.createEvent}
            </Link>
          </EmptyState>
        </div>
      ) : (
        <ul className="mt-10 grid gap-4 sm:grid-cols-2">
          {parties.map((party) => (
            <li key={party.id}>
              <Link
                href={`/dashboard/parties/${party.id}`}
                className={`${card} block h-full transition-colors hover:border-brand-primary`}
              >
                <p className="text-sm font-semibold text-brand-accent">
                  {t.common[party.eventType]}
                </p>
                <h2 className="mt-1 text-2xl">{party.name}</h2>
                <p className="mt-2 text-brand-text-light">
                  {formatDate(party.eventDate, locale) ?? t.common.dateNotSet}
                </p>
                <p className="mt-3 text-sm text-brand-text-light">
                  {plural(locale, t.party.courtMembers, party.courtCount)}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
