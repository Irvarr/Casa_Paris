"use client";

import { useActionState, useState, useTransition } from "react";

import { button, field, Field, FormError } from "@/components/ui";
import { useLocale, useMessages } from "@/i18n/client";
import { fmt, plural } from "@/i18n/define";
import type { ActionState } from "@/lib/parties/actions";
import {
  addTablesAction,
  removeTableAction,
  seatGuestsAction,
  updateTableAction,
} from "@/lib/seating/actions";
import { chairs, type SeatedTable, type SeatingGuest } from "@/lib/seating/plan";

export function SeatingPlanner({
  partyId,
  tables,
  unseated,
}: {
  partyId: string;
  tables: SeatedTable[];
  unseated: SeatingGuest[];
}) {
  const t = useMessages("seating");
  const locale = useLocale();
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [pending, startTransition] = useTransition();

  const everyone = [...unseated, ...tables.flatMap((table) => table.guests)];
  const chosen = everyone.filter((guest) => selected.has(guest.id));
  const people = chosen.reduce((sum, guest) => sum + chairs(guest), 0);

  function toggle(id: string) {
    setSelected((current) => {
      const next = new Set(current);
      if (!next.delete(id)) next.add(id);
      return next;
    });
  }

  function seat(guestIds: string[], tableId: string | null) {
    const formData = new FormData();
    formData.set("partyId", partyId);
    formData.set("tableId", tableId ?? "");
    for (const id of guestIds) formData.append("guestId", id);
    startTransition(async () => {
      await seatGuestsAction(formData);
      setSelected(new Set());
    });
  }

  return (
    <div className="no-print flex flex-col gap-10">
      <section>
        <h2 className="text-2xl">{t.unseatedTitle}</h2>
        {unseated.length === 0 ? (
          <p className="mt-3 text-brand-text-light">{t.everyoneSeated}</p>
        ) : (
          <ul className="mt-4 flex flex-wrap gap-2">
            {unseated.map((guest) => (
              <li key={guest.id}>
                <button
                  type="button"
                  aria-pressed={selected.has(guest.id)}
                  onClick={() => toggle(guest.id)}
                  className="min-h-11 cursor-pointer rounded-full border border-brand-border bg-brand-bg px-4 text-left transition-colors hover:border-brand-primary aria-pressed:border-brand-primary aria-pressed:bg-brand-primary aria-pressed:text-white"
                >
                  <GuestLabel guest={guest} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      {tables.length > 0 ? (
        <ul className="grid gap-4 sm:grid-cols-2">
          {tables.map((table) => (
            <li
              key={table.id}
              className="flex flex-col rounded-card border border-brand-border p-5"
            >
              <TableHeader partyId={partyId} table={table} />
              {table.guests.length === 0 ? (
                <p className="mt-3 text-sm text-brand-text-light">{t.emptyTable}</p>
              ) : (
                <ul className="mt-3 flex flex-col">
                  {table.guests.map((guest) => (
                    <li key={guest.id} className="flex items-center justify-between gap-2">
                      <GuestLabel guest={guest} />
                      <button
                        type="button"
                        disabled={pending}
                        onClick={() => seat([guest.id], null)}
                        aria-label={fmt(t.moveOff, { name: guest.fullName })}
                        className={button.quiet}
                      >
                        ×
                      </button>
                    </li>
                  ))}
                </ul>
              )}
              {chosen.length > 0 ? (
                <button
                  type="button"
                  disabled={pending}
                  onClick={() => seat([...selected], table.id)}
                  className={`${button.primary} mt-4`}
                >
                  {plural(locale, t.seatHere, people)}
                </button>
              ) : null}
            </li>
          ))}
        </ul>
      ) : null}

      <section className="rounded-card border border-brand-border p-6">
        <h2 className="text-2xl">{t.addTitle}</h2>
        <div className="mt-5">
          <AddTables partyId={partyId} />
        </div>
      </section>
    </div>
  );
}

function GuestLabel({ guest }: { guest: SeatingGuest }) {
  const t = useMessages("seating");
  const extra = chairs(guest) - 1;
  return (
    <span>
      {guest.fullName}
      {extra > 0 ? ` +${extra}` : ""}
      {guest.rsvpStatus === "yes" ? null : (
        <span className="ml-1.5 text-sm opacity-80">({t.noReply})</span>
      )}
    </span>
  );
}

function TableHeader({ partyId, table }: { partyId: string; table: SeatedTable }) {
  const t = useMessages("seating");
  const common = useMessages("common");
  const [editing, setEditing] = useState(false);
  const [state, action, pending] = useActionState<ActionState, FormData>(
    async (previous, formData) => {
      const next = await updateTableAction(previous, formData);
      if (next.ok) setEditing(false);
      return next;
    },
    {},
  );
  const over = table.used - table.capacity;

  if (editing) {
    return (
      <div>
        <form action={action} className="flex flex-col gap-3">
          <input type="hidden" name="partyId" value={partyId} />
          <input type="hidden" name="tableId" value={table.id} />
          <Field id={`table-${table.id}`} label={t.name}>
            <input
              id={`table-${table.id}`}
              name="name"
              required
              maxLength={60}
              defaultValue={table.name}
              className={field}
            />
          </Field>
          <Field id={`capacity-${table.id}`} label={t.perTable}>
            <input
              id={`capacity-${table.id}`}
              name="capacity"
              type="number"
              min={1}
              max={60}
              required
              defaultValue={table.capacity}
              className={field}
            />
          </Field>
          <FormError>{state.error}</FormError>
          <div className="flex flex-wrap gap-2">
            <button type="submit" disabled={pending} className={button.primary}>
              {common.save}
            </button>
            <button
              type="button"
              onClick={() => setEditing(false)}
              className={button.quiet}
            >
              {common.cancel}
            </button>
          </div>
        </form>
        <form action={removeTableAction} className="mt-2">
          <input type="hidden" name="partyId" value={partyId} />
          <input type="hidden" name="tableId" value={table.id} />
          <button type="submit" className={`${button.quiet} -ml-3 text-brand-danger`}>
            {t.remove}
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="flex items-start justify-between gap-3">
      <div>
        <h3 className="text-xl">{table.name}</h3>
        <p
          className={`text-sm ${over > 0 ? "font-semibold text-brand-danger" : "text-brand-text-light"}`}
        >
          {fmt(t.used, { used: table.used, capacity: table.capacity })}
          {over > 0 ? ` · ${fmt(t.over, { count: over })}` : ""}
        </p>
      </div>
      <button type="button" onClick={() => setEditing(true)} className={button.quiet}>
        {t.edit}
        <span className="sr-only"> {table.name}</span>
      </button>
    </div>
  );
}

function AddTables({ partyId }: { partyId: string }) {
  const t = useMessages("seating");
  const [state, action, pending] = useActionState<ActionState, FormData>(
    addTablesAction,
    {},
  );
  return (
    <form action={action} className="flex flex-wrap items-end gap-4">
      <input type="hidden" name="partyId" value={partyId} />
      <div className="w-36">
        <Field id="count" label={t.howMany}>
          <input
            id="count"
            name="count"
            type="number"
            min={1}
            max={60}
            required
            defaultValue={1}
            className={field}
          />
        </Field>
      </div>
      <div className="w-36">
        <Field id="capacity" label={t.perTable}>
          <input
            id="capacity"
            name="capacity"
            type="number"
            min={1}
            max={60}
            required
            defaultValue={10}
            className={field}
          />
        </Field>
      </div>
      <button type="submit" disabled={pending} className={button.secondary}>
        {t.addSubmit}
      </button>
      <FormError>{state.error}</FormError>
    </form>
  );
}

export function PrintButton() {
  const t = useMessages("seating");
  return (
    <button type="button" onClick={() => window.print()} className={button.secondary}>
      {t.print}
    </button>
  );
}
