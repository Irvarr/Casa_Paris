"use client";

import { useState } from "react";

import { button, field, Field } from "@/components/ui";
import { useLocale, useMessages } from "@/i18n/client";
import { fmt } from "@/i18n/define";
import { formatMoney, parseMoney } from "@/i18n/format";
import { budgetCategories, splitBudget } from "@/lib/budget/categories";

import { EventTypeChoice, PrintButton, SaveTool, type EventType } from "./save-tool";

const START_TOTAL = "15000";
const toInput = (cents: number) => String(Math.round(cents / 100));

const startingAmounts = (type: EventType, total: string) =>
  Object.fromEntries(
    splitBudget(type, parseMoney(total) ?? 0).map((part) => [
      part.key,
      toInput(part.cents),
    ]),
  );

export function BudgetCalculator() {
  const t = useMessages("tools");
  const locale = useLocale();
  const [type, setType] = useState<EventType>("quinceanera");
  const [total, setTotal] = useState(START_TOTAL);
  const [guests, setGuests] = useState("120");
  const [amounts, setAmounts] = useState(() => startingAmounts("quinceanera", START_TOTAL));
  const [padrino, setPadrino] = useState<Record<string, boolean>>({});
  /** Once someone edits an amount, changing the total no longer overwrites it. */
  const [edited, setEdited] = useState(false);

  const money = (cents: number) => formatMoney(cents, locale);
  const totalCents = parseMoney(total) ?? 0;
  const rows = budgetCategories[type].map((category) => ({
    key: category.key,
    name: category.label[locale],
    cents: parseMoney(amounts[category.key] ?? "") ?? 0,
    covered: padrino[category.key] ?? false,
  }));
  const sum = rows.reduce((all, row) => all + row.cents, 0);
  const covered = rows.reduce((all, row) => all + (row.covered ? row.cents : 0), 0);
  const gap = totalCents - sum;
  const guestCount = Number.parseInt(guests, 10) || 0;

  function restart(nextType: EventType, nextTotal: string) {
    setAmounts(startingAmounts(nextType, nextTotal));
    setEdited(false);
  }

  return (
    <div className="grid items-start gap-10 lg:grid-cols-[3fr_2fr]">
      <div>
        <EventTypeChoice
          value={type}
          onChange={(next) => {
            setType(next);
            setPadrino({});
            restart(next, total);
          }}
        />
        <div className="mt-6 grid max-w-md grid-cols-2 gap-4">
          <Field id="total" label={t.budgetTotal}>
            <input
              id="total"
              inputMode="decimal"
              maxLength={11}
              value={total}
              onChange={(event) => {
                setTotal(event.target.value);
                if (!edited) setAmounts(startingAmounts(type, event.target.value));
              }}
              className={field}
            />
          </Field>
          <Field id="guests" label={t.budgetGuests}>
            <input
              id="guests"
              inputMode="numeric"
              maxLength={5}
              value={guests}
              onChange={(event) => setGuests(event.target.value)}
              className={field}
            />
          </Field>
        </div>

        <table className="mt-8 w-full text-left">
          <thead className="text-sm text-brand-text-light">
            <tr>
              <th className="pb-2 font-normal">{t.budgetItem}</th>
              <th className="pb-2 font-normal">{t.budgetAmount}</th>
              <th className="pb-2 text-right font-normal">{t.budgetPadrino}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-brand-border border-y border-brand-border">
            {rows.map((row) => (
              <tr key={row.key}>
                <th scope="row" className="py-2 pr-3 font-semibold">
                  <label htmlFor={`amount-${row.key}`}>{row.name}</label>
                </th>
                <td className="w-28 py-2 sm:w-36">
                  <input
                    id={`amount-${row.key}`}
                    inputMode="decimal"
                    maxLength={11}
                    value={amounts[row.key] ?? ""}
                    onChange={(event) => {
                      setEdited(true);
                      setAmounts((current) => ({
                        ...current,
                        [row.key]: event.target.value,
                      }));
                    }}
                    className={`${field} tabular-nums`}
                  />
                </td>
                <td className="py-2 text-right">
                  <label className="inline-flex size-11 cursor-pointer items-center justify-center">
                    <input
                      type="checkbox"
                      aria-label={fmt(t.budgetPadrinoFor, { item: row.name })}
                      checked={row.covered}
                      onChange={(event) =>
                        setPadrino((current) => ({
                          ...current,
                          [row.key]: event.target.checked,
                        }))
                      }
                      className="size-5 accent-brand-primary"
                    />
                  </label>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-4 text-sm text-brand-text-light">{t.budgetNote}</p>
        {edited ? (
          <button
            type="button"
            onClick={() => restart(type, total)}
            className={`${button.quiet} no-print mt-2 -ml-3`}
          >
            {t.budgetReset}
          </button>
        ) : null}
      </div>

      <aside className="flex flex-col gap-6 lg:sticky lg:top-24">
        <section
          aria-live="polite"
          className="rounded-card bg-brand-primary p-6 text-white"
        >
          <p>{t.budgetFamily}</p>
          <p className="font-heading text-5xl">{money(sum - covered)}</p>
          <dl className="mt-5 flex flex-col gap-2 border-t border-white/25 pt-4">
            {[
              [t.budgetSum, money(sum)],
              [t.budgetCovered, money(covered)],
              ...(guestCount > 0
                ? [[t.budgetPerGuest, money(Math.round(sum / guestCount / 100) * 100)]]
                : []),
            ].map(([name, value]) => (
              <div key={name} className="flex justify-between gap-4">
                <dt className="text-white/85">{name}</dt>
                <dd className="font-semibold tabular-nums">{value}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-4 font-semibold text-brand-marigold">
            {gap === 0
              ? t.budgetExact
              : fmt(gap > 0 ? t.budgetUnder : t.budgetOver, {
                  amount: money(Math.abs(gap)),
                })}
          </p>
        </section>
        <div className="no-print">
          <PrintButton />
        </div>
        <SaveTool
          body={t.budgetSaveBody}
          draft={() => ({
            tool: "budget-calculator",
            eventType: type,
            totalCents: totalCents || null,
            lines: rows.map((row) => ({ name: row.name, estimateCents: row.cents })),
          })}
        />
      </aside>
    </div>
  );
}
