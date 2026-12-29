"use server";

import { and, eq } from "drizzle-orm";
import { z } from "zod";

import { getDb } from "@/db";
import { budgetItems, parties, registryItems } from "@/db/schema";
import { errorText } from "@/i18n/action";
import { parseMoney } from "@/i18n/format";
import { requireActionParty } from "@/lib/auth/require";
import { isUuid } from "@/lib/ids";
import type { ActionState } from "@/lib/parties/actions";
import { revalidateLocalized } from "@/lib/revalidate";

import { budgetCategories, splitBudget } from "./categories";
import { listBudget, listRegistryOptions } from "./queries";

const done = (): ActionState => ({ ok: true, at: Date.now() });

function refresh(partyId: string) {
  revalidateLocalized(`/dashboard/parties/${partyId}`);
  revalidateLocalized(`/dashboard/parties/${partyId}/budget`);
}

const money = z
  .string()
  .trim()
  .transform((value, ctx) => {
    if (value === "") return null;
    const cents = parseMoney(value);
    if (cents === null) ctx.addIssue({ code: "custom", message: "amountInvalid" });
    return cents;
  });

export async function saveBudgetTotalAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const { party, t } = await requireActionParty(formData);
  const parsed = money.safeParse(formData.get("total") ?? "");
  if (!parsed.success) return { error: errorText(t, parsed.error.issues) };

  await getDb()
    .update(parties)
    .set({ budgetCents: parsed.data, updatedAt: new Date() })
    .where(eq(parties.id, party.id));
  refresh(party.id);
  return done();
}

/** Adds the usual lines, split from the total when there is one. */
export async function startBudgetAction(formData: FormData): Promise<void> {
  const { party, locale } = await requireActionParty(formData);
  if ((await listBudget(party.id)).length > 0) return;

  const registry = await listRegistryOptions(party.id);
  const split = splitBudget(party.eventType, party.budgetCents ?? 0);
  await getDb()
    .insert(budgetItems)
    .values(
      budgetCategories[party.eventType].map((category, index) => ({
        partyId: party.id,
        name: category.label[locale],
        estimateCents: split[index].cents,
        registryItemId:
          registry.find(
            (item) =>
              item.sponsorshipKey && category.sponsorships.includes(item.sponsorshipKey),
          )?.id ?? null,
        sortOrder: index,
      })),
    );
  refresh(party.id);
}

const itemSchema = z.object({
  name: z.string().trim().min(1, "nameRequired").max(120),
  vendor: z.string().trim().max(160),
  estimate: money,
  actual: money,
  paid: money,
  dueDate: z.union([z.literal(""), z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "dateInvalid")]),
  notes: z.string().trim().max(800),
  registryItemId: z.string(),
});

export async function saveBudgetItemAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const { party, t } = await requireActionParty(formData);
  const get = (name: string) => String(formData.get(name) ?? "");
  const parsed = itemSchema.safeParse({
    name: get("name"),
    vendor: get("vendor"),
    estimate: get("estimate"),
    actual: get("actual"),
    paid: get("paid"),
    dueDate: get("dueDate"),
    notes: get("notes"),
    registryItemId: get("registryItemId"),
  });
  if (!parsed.success) return { error: errorText(t, parsed.error.issues) };

  // The linked gift must be on this event's own registry.
  let registryItemId: string | null = null;
  if (isUuid(parsed.data.registryItemId)) {
    const [item] = await getDb()
      .select({ id: registryItems.id })
      .from(registryItems)
      .where(
        and(
          eq(registryItems.id, parsed.data.registryItemId),
          eq(registryItems.partyId, party.id),
        ),
      );
    registryItemId = item?.id ?? null;
  }

  const values = {
    name: parsed.data.name,
    vendor: parsed.data.vendor || null,
    estimateCents: parsed.data.estimate ?? 0,
    actualCents: parsed.data.actual,
    paidCents: parsed.data.paid ?? 0,
    dueDate: parsed.data.dueDate || null,
    notes: parsed.data.notes || null,
    registryItemId,
  };

  const itemId = formData.get("itemId");
  if (isUuid(itemId)) {
    await getDb()
      .update(budgetItems)
      .set({ ...values, updatedAt: new Date() })
      .where(and(eq(budgetItems.id, itemId), eq(budgetItems.partyId, party.id)));
  } else {
    await getDb()
      .insert(budgetItems)
      .values({ ...values, partyId: party.id, sortOrder: 1000 });
  }
  refresh(party.id);
  return done();
}

export async function removeBudgetItemAction(formData: FormData): Promise<void> {
  const { party } = await requireActionParty(formData);
  const itemId = formData.get("itemId");
  if (!isUuid(itemId)) return;
  await getDb()
    .delete(budgetItems)
    .where(and(eq(budgetItems.id, itemId), eq(budgetItems.partyId, party.id)));
  refresh(party.id);
}
