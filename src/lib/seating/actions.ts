"use server";

import { and, eq, inArray, sql } from "drizzle-orm";
import { z } from "zod";

import { getDb } from "@/db";
import { guests, seatingTables } from "@/db/schema";
import { errorText } from "@/i18n/action";
import { fmt } from "@/i18n/define";
import { requireActionParty } from "@/lib/auth/require";
import { isUuid } from "@/lib/ids";
import type { ActionState } from "@/lib/parties/actions";
import { revalidateLocalized } from "@/lib/revalidate";

import { listSeating } from "./queries";

const done = (): ActionState => ({ ok: true, at: Date.now() });

function refresh(partyId: string) {
  revalidateLocalized(`/dashboard/parties/${partyId}`);
  revalidateLocalized(`/dashboard/parties/${partyId}/seating`);
}

const whole = (min: number, max: number) =>
  z.coerce
    .number("quantityInvalid")
    .int("quantityInvalid")
    .min(min, "quantityInvalid")
    .max(max, "quantityInvalid");

export async function addTablesAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const { party, t } = await requireActionParty(formData);
  const parsed = z
    .object({ count: whole(1, 60), capacity: whole(1, 60) })
    .safeParse({
      count: formData.get("count"),
      capacity: formData.get("capacity"),
    });
  if (!parsed.success) return { error: errorText(t, parsed.error.issues) };

  const existing = (await listSeating(party.id)).tables.length;
  if (existing + parsed.data.count > 120) return { error: t.errors.checkForm };
  await getDb()
    .insert(seatingTables)
    .values(
      Array.from({ length: parsed.data.count }, (_, i) => ({
        partyId: party.id,
        name: fmt(t.seating.tableName, { number: existing + i + 1 }),
        capacity: parsed.data.capacity,
        sortOrder: existing + i,
      })),
    );
  refresh(party.id);
  return done();
}

export async function updateTableAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const { party, t } = await requireActionParty(formData);
  const tableId = formData.get("tableId");
  const parsed = z
    .object({
      name: z.string().trim().min(1, "nameRequired").max(60),
      capacity: whole(1, 60),
    })
    .safeParse({ name: formData.get("name"), capacity: formData.get("capacity") });
  if (!isUuid(tableId)) return { error: t.errors.checkForm };
  if (!parsed.success) return { error: errorText(t, parsed.error.issues) };

  await getDb()
    .update(seatingTables)
    .set(parsed.data)
    .where(and(eq(seatingTables.id, tableId), eq(seatingTables.partyId, party.id)));
  refresh(party.id);
  return done();
}

export async function removeTableAction(formData: FormData): Promise<void> {
  const { party } = await requireActionParty(formData);
  const tableId = formData.get("tableId");
  if (!isUuid(tableId)) return;
  await getDb()
    .delete(seatingTables)
    .where(and(eq(seatingTables.id, tableId), eq(seatingTables.partyId, party.id)));
  refresh(party.id);
}

/** Moves guests to a table, or off any table when `tableId` is empty. */
export async function seatGuestsAction(formData: FormData): Promise<void> {
  const { party } = await requireActionParty(formData);
  const guestIds = formData.getAll("guestId").filter(isUuid);
  if (guestIds.length === 0) return;

  const tableId = formData.get("tableId");
  const target = isUuid(tableId)
    ? // Reading the table in the same statement keeps another event's table out.
      sql`(select id from seating_tables where id = ${tableId} and party_id = ${party.id})`
    : null;
  await getDb()
    .update(guests)
    .set({ seatingTableId: target, updatedAt: new Date() })
    .where(and(eq(guests.partyId, party.id), inArray(guests.id, guestIds)));
  refresh(party.id);
}
