import type { Metadata } from "next";

import { Link } from "@/i18n/client";
import type { Locale } from "@/i18n/config";
import { fmt, plural } from "@/i18n/define";
import { daysUntil, formatDate, formatMoney } from "@/i18n/format";
import type { Messages } from "@/i18n/messages";
import { getI18n } from "@/i18n/server";
import { requirePartyPage } from "@/lib/auth/require";
import {
  listChecklistTasks,
  summarizeChecklist,
} from "@/lib/checklists/queries";
import { listGuests, summarize } from "@/lib/guests/queries";
import { listCourtMembers } from "@/lib/parties/queries";
import { listBudget, summarizeBudget } from "@/lib/budget/queries";
import { planSeating } from "@/lib/seating/plan";
import { listSeating } from "@/lib/seating/queries";
import { getSiteStatus } from "@/lib/sites/queries";
import {
  listActiveClaims,
  listRegistryItems,
  summarizeRegistry,
} from "@/lib/registry/queries";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t.party.yourEvents };
}

function countdown(
  eventDate: string | null,
  locale: Locale,
  t: Messages["party"],
): string | null {
  if (!eventDate) return null;
  const days = daysUntil(eventDate);
  if (days < 0) return t.passed;
  if (days === 0) return t.today;
  if (days === 1) return t.tomorrow;
  return fmt(t.daysToGo, { count: days.toLocaleString(locale) });
}

export default async function PartyPage({
  params,
}: PageProps<"/[lang]/dashboard/parties/[partyId]">) {
  const { party, locale, t } = await requirePartyPage(params);

  const [court, guests, tasks, items, site, lines, seating] = await Promise.all([
    listCourtMembers(party.id),
    listGuests(party.id),
    listChecklistTasks(party.id),
    listRegistryItems(party.id, locale),
    getSiteStatus(party.id),
    listBudget(party.id),
    listSeating(party.id),
  ]);
  const budget = summarizeBudget(lines);
  const plan = planSeating(seating.tables, seating.guests);
  const gifts = summarizeRegistry(items, await listActiveClaims(party.id));
  const rsvp = summarize(guests);
  const progress = summarizeChecklist(tasks);
  const base = `/dashboard/parties/${party.id}`;

  const sections = [
    {
      href: `${base}/registry`,
      title:
        party.eventType === "quinceanera"
          ? t.registry.titleQuince
          : t.registry.titleWedding,
      status:
        gifts.total === 0
          ? t.party.noRegistry
          : fmt(t.party.registryLine, {
              covered: gifts.covered,
              total: gifts.total,
            }),
    },
    {
      href: `${base}/court`,
      title: t.party.courtTitle,
      status:
        court.length === 0
          ? t.party.noCourt
          : plural(locale, t.party.members, court.length),
    },
    {
      href: `${base}/website`,
      title: t.party.websiteTitle,
      status: site?.isPublished ? t.party.websiteOn : t.party.websiteOff,
    },
    {
      href: `${base}/guests`,
      title: t.party.guestsTitle,
      status:
        rsvp.total === 0
          ? t.party.noGuests
          : fmt(t.party.guestsLine, {
              attending: rsvp.attending,
              pending: rsvp.pending,
            }),
    },
    {
      href: `${base}/budget`,
      title: t.party.budgetTitle,
      status:
        budget.costCents === 0
          ? t.party.noBudget
          : fmt(t.party.budgetLine, {
              left: formatMoney(budget.leftCents, locale),
              cost: formatMoney(budget.costCents, locale),
            }),
    },
    {
      href: `${base}/seating`,
      title: t.party.seatingTitle,
      status:
        plan.tables.length === 0
          ? t.party.noSeating
          : fmt(t.party.seatingLine, {
              seated: plan.seated,
              needed: plan.chairsNeeded,
            }),
    },
    {
      href: `${base}/checklist`,
      title: t.party.checklistTitle,
      status:
        progress.total === 0
          ? t.party.noTasks
          : [
              fmt(t.party.tasksLine, {
                complete: progress.complete,
                total: progress.total,
              }),
              progress.overdue > 0
                ? fmt(t.party.overdue, { count: progress.overdue })
                : null,
            ]
              .filter(Boolean)
              .join(" · "),
    },
    {
      href: `${base}/settings`,
      title: t.party.settingsTitle,
      status: t.party.settingsBody,
    },
  ];

  return (
    <main className="mx-auto max-w-5xl px-6 py-12">
      <Link
        href="/dashboard"
        className="text-sm text-brand-text-light transition-colors hover:text-brand-accent"
      >
        ← {t.party.yourEvents}
      </Link>

      <p className="mt-4 font-semibold text-brand-accent">
        {t.common[party.eventType]}
      </p>
      <h1 className="mt-1 text-4xl sm:text-5xl">{party.name}</h1>
      <p className="mt-3 text-brand-text-light">
        {[
          formatDate(party.eventDate, locale, "full") ?? t.common.dateNotSet,
          party.eventLocation,
          countdown(party.eventDate, locale, t.party),
        ]
          .filter(Boolean)
          .join(" · ")}
      </p>

      <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {sections.map((section) => (
          <li key={section.href}>
            <Link
              href={section.href}
              className="block h-full rounded-card border border-brand-border bg-brand-surface p-6 transition-colors hover:border-brand-primary"
            >
              <h2 className="text-2xl">{section.title}</h2>
              <p className="mt-1 text-brand-text-light">{section.status}</p>
            </Link>
          </li>
        ))}
      </ul>

      {party.notes ? (
        <section className="mt-8">
          <h2 className="text-2xl">{t.party.notesTitle}</h2>
          <p className="mt-2 max-w-2xl whitespace-pre-wrap text-brand-text-light">
            {party.notes}
          </p>
        </section>
      ) : null}
    </main>
  );
}
