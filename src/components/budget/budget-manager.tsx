"use client";

import { useActionState, useState } from "react";

import { button, field, Field, FormError } from "@/components/ui";
import { useLocale, useMessages } from "@/i18n/client";
import { fmt } from "@/i18n/define";
import { formatDate, formatMoney } from "@/i18n/format";
import {
  removeBudgetItemAction,
  saveBudgetItemAction,
  saveBudgetTotalAction,
} from "@/lib/budget/actions";
import type { BudgetLine } from "@/lib/budget/queries";
import type { ActionState } from "@/lib/parties/actions";

interface RegistryOption {
  id: string;
  title: string;
}

const dollars = (cents: number | null) =>
  cents === null ? "" : (cents / 100).toString();

export function BudgetTotal({
  partyId,
  budgetCents,
}: {
  partyId: string;
  budgetCents: number | null;
}) {
  const t = useMessages("budget");
  const common = useMessages("common");
  const [state, action, pending] = useActionState<ActionState, FormData>(
    saveBudgetTotalAction,
    {},
  );
  return (
    <form action={action} className="flex flex-wrap items-end gap-3">
      <input type="hidden" name="partyId" value={partyId} />
      <div className="grow sm:max-w-56">
        <Field id="total" label={t.totalLabel}>
          <input
            id="total"
            name="total"
            inputMode="decimal"
            maxLength={12}
            defaultValue={dollars(budgetCents)}
            placeholder="$"
            className={field}
          />
        </Field>
      </div>
      <button type="submit" disabled={pending} className={button.secondary}>
        {pending ? common.saving : t.totalSave}
      </button>
      <FormError>{state.error}</FormError>
    </form>
  );
}

export function BudgetLines({
  partyId,
  lines,
  registry,
  todayIso,
}: {
  partyId: string;
  lines: BudgetLine[];
  registry: RegistryOption[];
  todayIso: string;
}) {
  const t = useMessages("budget");
  const common = useMessages("common");
  const locale = useLocale();
  const [editingId, setEditingId] = useState<string | null>(null);
  const money = (cents: number) => formatMoney(cents, locale);

  return (
    <ul className="divide-y divide-brand-border rounded-card border border-brand-border">
      {lines.map((line) => {
        const paidOff = line.costCents > 0 && line.leftCents === 0;
        const overdue = !paidOff && line.dueDate !== null && line.dueDate < todayIso;
        return (
          <li key={line.id} className="p-5">
            {editingId === line.id ? (
              <>
                <BudgetForm
                  partyId={partyId}
                  line={line}
                  registry={registry}
                  onSaved={() => setEditingId(null)}
                />
                <button
                  type="button"
                  onClick={() => setEditingId(null)}
                  className={`${button.quiet} mt-2`}
                >
                  {common.cancel}
                </button>
              </>
            ) : (
              <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-2">
                <div className="min-w-0">
                  <p className="text-lg font-semibold">{line.name}</p>
                  {line.vendor ? (
                    <p className="text-brand-text-light">{line.vendor}</p>
                  ) : null}
                  <p className="mt-1 text-sm text-brand-text-light">
                    {[
                      line.coveredCents > 0
                        ? fmt(t.lineCovered, { amount: money(line.coveredCents) })
                        : null,
                      line.paidCents > 0
                        ? fmt(t.linePaid, { amount: money(line.paidCents) })
                        : null,
                      paidOff
                        ? t.linePaidOff
                        : line.leftCents > 0 && line.leftCents !== line.costCents
                          ? fmt(t.lineLeft, { amount: money(line.leftCents) })
                          : null,
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                  {line.dueDate && !paidOff ? (
                    <p
                      className={`text-sm font-semibold ${overdue ? "text-brand-danger" : "text-brand-primary"}`}
                    >
                      {fmt(overdue ? t.overdueOn : t.dueOn, {
                        date: formatDate(line.dueDate, locale) ?? "",
                      })}
                    </p>
                  ) : null}
                  {line.notes ? (
                    <p className="mt-1 text-sm text-brand-text-light">{line.notes}</p>
                  ) : null}
                </div>
                <div className="ml-auto text-right">
                  <p className="text-xl font-semibold tabular-nums">
                    {money(line.costCents)}
                  </p>
                  {line.actualCents === null ? (
                    <p className="text-sm text-brand-text-light">{t.estimated}</p>
                  ) : null}
                  <div className="-mr-3 flex justify-end">
                    <button
                      type="button"
                      onClick={() => setEditingId(line.id)}
                      className={button.quiet}
                    >
                      {common.edit}
                      <span className="sr-only"> {line.name}</span>
                    </button>
                    <form action={removeBudgetItemAction}>
                      <input type="hidden" name="partyId" value={partyId} />
                      <input type="hidden" name="itemId" value={line.id} />
                      <button
                        type="submit"
                        className={`${button.quiet} hover:text-brand-danger`}
                      >
                        {common.remove}
                        <span className="sr-only"> {line.name}</span>
                      </button>
                    </form>
                  </div>
                </div>
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}

export function BudgetForm({
  partyId,
  line,
  registry,
  onSaved,
}: {
  partyId: string;
  line?: BudgetLine;
  registry: RegistryOption[];
  onSaved?: () => void;
}) {
  const t = useMessages("budget");
  const common = useMessages("common");
  const [state, action, pending] = useActionState<ActionState, FormData>(
    async (previous, formData) => {
      const next = await saveBudgetItemAction(previous, formData);
      if (next.ok) onSaved?.();
      return next;
    },
    {},
  );
  const id = line?.id ?? "new";

  const amount = (name: "estimate" | "actual" | "paid", text: string, cents: number | null, hint?: string) => (
    <Field id={`${name}-${id}`} label={text} hint={hint}>
      <input
        id={`${name}-${id}`}
        name={name}
        inputMode="decimal"
        maxLength={12}
        defaultValue={cents ? dollars(cents) : ""}
        placeholder="$"
        className={field}
      />
    </Field>
  );

  return (
    <form key={line ? line.id : (state.at ?? 0)} action={action} className="flex flex-col gap-5">
      <input type="hidden" name="partyId" value={partyId} />
      {line ? <input type="hidden" name="itemId" value={line.id} /> : null}
      <div className="grid gap-5 sm:grid-cols-2">
        <Field id={`name-${id}`} label={t.name}>
          <input
            id={`name-${id}`}
            name="name"
            required
            maxLength={120}
            defaultValue={line?.name}
            className={field}
          />
        </Field>
        <Field id={`vendor-${id}`} label={t.vendor}>
          <input
            id={`vendor-${id}`}
            name="vendor"
            maxLength={160}
            defaultValue={line?.vendor ?? ""}
            placeholder={common.optional}
            className={field}
          />
        </Field>
      </div>
      <div className="grid gap-5 sm:grid-cols-3">
        {amount("estimate", t.estimate, line?.estimateCents ?? null)}
        {amount("actual", t.actual, line?.actualCents ?? null, t.actualHint)}
        {amount("paid", t.paidSoFar, line?.paidCents ?? null)}
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field id={`due-${id}`} label={t.due}>
          <input
            id={`due-${id}`}
            name="dueDate"
            type="date"
            defaultValue={line?.dueDate ?? ""}
            className={field}
          />
        </Field>
        {registry.length > 0 ? (
          <Field id={`linked-${id}`} label={t.linked} hint={t.linkedHint}>
            <select
              id={`linked-${id}`}
              name="registryItemId"
              defaultValue={line?.registryItemId ?? ""}
              className={field}
            >
              <option value="">{t.linkedNone}</option>
              {registry.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.title}
                </option>
              ))}
            </select>
          </Field>
        ) : null}
      </div>
      <Field id={`notes-${id}`} label={t.notes}>
        <input
          id={`notes-${id}`}
          name="notes"
          maxLength={800}
          defaultValue={line?.notes ?? ""}
          placeholder={common.optional}
          className={field}
        />
      </Field>
      <FormError>{state.error}</FormError>
      <div>
        <button type="submit" disabled={pending} className={button.primary}>
          {pending ? common.saving : line ? common.save : t.addSubmit}
        </button>
      </div>
    </form>
  );
}
