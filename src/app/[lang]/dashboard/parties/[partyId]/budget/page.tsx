import type { Metadata } from "next";

import {
  BudgetForm,
  BudgetLines,
  BudgetTotal,
} from "@/components/budget/budget-manager";
import { PartyHeader } from "@/components/dashboard/party-header";
import { button } from "@/components/ui";
import { I18nProvider } from "@/i18n/client";
import { fmt } from "@/i18n/define";
import { formatMoney } from "@/i18n/format";
import { getI18n } from "@/i18n/server";
import { requirePartyPage } from "@/lib/auth/require";
import { startBudgetAction } from "@/lib/budget/actions";
import {
  coveredByItem,
  listBudget,
  listRegistryOptions,
  summarizeBudget,
} from "@/lib/budget/queries";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t.budget.title };
}

export default async function BudgetPage({
  params,
}: PageProps<"/[lang]/dashboard/parties/[partyId]/budget">) {
  const { party, locale, t } = await requirePartyPage(params);
  const [lines, registry, covered] = await Promise.all([
    listBudget(party.id),
    listRegistryOptions(party.id),
    coveredByItem(party.id),
  ]);
  const summary = summarizeBudget(lines);
  const money = (cents: number) => formatMoney(cents, locale);

  const linked = new Set(lines.map((line) => line.registryItemId));
  const unlinkedCents = [...covered]
    .filter(([itemId]) => !linked.has(itemId))
    .reduce((sum, [, cents]) => sum + cents, 0);

  const familyCost = summary.costCents - summary.coveredCents;
  const budget = party.budgetCents;
  const spare = budget === null ? null : budget - familyCost;

  const stats = [
    { label: t.budget.planned, value: money(summary.costCents) },
    { label: t.budget.covered, value: money(summary.coveredCents) },
    { label: t.budget.paid, value: money(summary.paidCents) },
    { label: t.budget.left, value: money(summary.leftCents) },
  ];

  return (
    <I18nProvider locale={locale} messages={{ budget: t.budget }}>
      <main className="mx-auto max-w-3xl px-6 py-12">
        <PartyHeader party={party} title={t.budget.title}>
          {t.budget.intro}
        </PartyHeader>

        <div className="mt-8">
          <BudgetTotal partyId={party.id} budgetCents={budget} />
        </div>

        {lines.length > 0 ? (
          <>
            <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-5 rounded-card bg-brand-secondary p-6 sm:grid-cols-4">
              {stats.map((stat) => (
                <div key={stat.label}>
                  <dt className="text-sm text-brand-text-light">{stat.label}</dt>
                  <dd className="font-heading text-3xl text-brand-primary">
                    {stat.value}
                  </dd>
                </div>
              ))}
            </dl>
            {spare !== null ? (
              <p
                className={`mt-4 font-semibold ${spare < 0 ? "text-brand-danger" : "text-brand-success"}`}
              >
                {fmt(spare < 0 ? t.budget.over : t.budget.within, {
                  amount: money(Math.abs(spare)),
                })}
              </p>
            ) : null}
            {unlinkedCents > 0 ? (
              <p className="mt-2 text-brand-text-light">
                {fmt(t.budget.unlinked, { amount: money(unlinkedCents) })}
              </p>
            ) : null}

            <h2 className="mt-10 text-2xl">{t.budget.linesTitle}</h2>
            <div className="mt-4">
              <BudgetLines
                partyId={party.id}
                lines={lines}
                registry={registry}
                todayIso={new Date().toISOString().slice(0, 10)}
              />
            </div>
          </>
        ) : (
          <section className="mt-8 rounded-card bg-brand-secondary p-6">
            <h2 className="text-2xl">{t.budget.startTitle}</h2>
            <p className="mt-2 max-w-xl text-brand-text-light">{t.budget.startBody}</p>
            <form action={startBudgetAction} className="mt-5">
              <input type="hidden" name="partyId" value={party.id} />
              <button type="submit" className={button.primary}>
                {t.budget.startButton}
              </button>
            </form>
          </section>
        )}

        <section className="mt-10 rounded-card border border-brand-border p-6">
          <h2 className="text-2xl">{t.budget.addTitle}</h2>
          <div className="mt-5">
            <BudgetForm partyId={party.id} registry={registry} />
          </div>
        </section>
      </main>
    </I18nProvider>
  );
}
