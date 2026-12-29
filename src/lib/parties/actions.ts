"use server";

import { and, eq, isNull, sql } from "drizzle-orm";
import { redirect } from "next/navigation";
import { z } from "zod";

import { getDb } from "@/db";
import { courtMembers, parties } from "@/db/schema";
import { errorText } from "@/i18n/action";
import { localePath } from "@/i18n/config";
import { requireActionParty, requireActionUser } from "@/lib/auth/require";
import { cloneDefaultChecklist, reschedule } from "@/lib/checklists/clone";
import { isUuid } from "@/lib/ids";
import { applyDraft, takeDraft } from "@/lib/planning/drafts";
import { revalidateLocalized } from "@/lib/revalidate";
import { generateSecretToken, slugWithSuffix } from "@/lib/tokens";

export interface ActionState {
  error?: string;
  /**
   * Set on a successful submit. `at` changes every time so a form can tell two
   * consecutive successes apart and reset itself for the next entry.
   */
  ok?: boolean;
  at?: number;
}

function success(): ActionState {
  return { ok: true, at: Date.now() };
}

const eventTypeSchema = z.enum(["wedding", "quinceanera"]);

const partySchema = z.object({
  name: z.string().trim().min(1, "eventNameRequired").max(120),
  eventType: eventTypeSchema,
  eventDate: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "dateInvalid")
    .optional()
    .or(z.literal("")),
  eventLocation: z.string().trim().max(200).optional(),
  notes: z.string().trim().max(2000).optional(),
  locale: z.enum(["en", "es"]),
});

function readPartyForm(formData: FormData) {
  return partySchema.safeParse({
    name: formData.get("name"),
    eventType: formData.get("eventType"),
    eventDate: formData.get("eventDate") ?? "",
    eventLocation: formData.get("eventLocation") ?? "",
    notes: formData.get("notes") ?? "",
    locale: formData.get("locale"),
  });
}

export async function createPartyAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const { user, locale: ownerLocale, t } = await requireActionUser();

  const parsed = readPartyForm(formData);
  if (!parsed.success) {
    return { error: errorText(t, parsed.error.issues) };
  }

  const { name, eventType, eventDate, eventLocation, notes, locale } =
    parsed.data;

  const created = await getDb()
    .insert(parties)
    .values({
      ownerUserId: user.id,
      name,
      eventType,
      eventDate: eventDate ? eventDate : null,
      eventLocation: eventLocation || null,
      notes: notes || null,
      locale,
      slug: slugWithSuffix(name),
      inviteToken: generateSecretToken(16),
    })
    .returning({ id: parties.id });

  // Every new party starts with the milestone checklist for its event type.
  await cloneDefaultChecklist(getDb(), {
    id: created[0].id,
    eventType,
    eventDate: eventDate || null,
    // The checklist is the owner's own tool, so it follows their language.
    locale: ownerLocale,
  });

  // The event exists by now, so a problem with the saved draft must not lose it.
  try {
    const draft = await takeDraft(formData.get("draft"));
    if (draft) await applyDraft({ id: created[0].id, eventType, locale }, draft);
  } catch (error) {
    console.error("Could not apply a planning draft", error);
  }

  revalidateLocalized("/dashboard");
  redirect(localePath(ownerLocale, `/dashboard/parties/${created[0].id}`));
}

export async function updatePartyAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const { party, t } = await requireActionParty(formData);

  const parsed = readPartyForm(formData);
  if (!parsed.success) {
    return { error: errorText(t, parsed.error.issues) };
  }

  const { name, eventType, eventDate, eventLocation, notes, locale } =
    parsed.data;

  await getDb()
    .update(parties)
    .set({
      name,
      eventType,
      eventDate: eventDate ? eventDate : null,
      eventLocation: eventLocation || null,
      notes: notes || null,
      locale,
      updatedAt: new Date(),
    })
    .where(eq(parties.id, party.id));

  // Moving the event shifts template-derived due dates; hand-set dates stay.
  if ((eventDate || null) !== party.eventDate) {
    await reschedule(getDb(), {
      id: party.id,
      eventDate: eventDate || null,
    });
  }

  revalidateLocalized(`/dashboard/parties/${party.id}`);
  revalidateLocalized(`/dashboard/parties/${party.id}/checklist`);
  revalidateLocalized("/dashboard");
  return success();
}

export async function deletePartyAction(formData: FormData): Promise<void> {
  const { user, party, locale } = await requireActionParty(formData);

  // Soft delete: a party carries guest replies we should not destroy outright.
  await getDb()
    .update(parties)
    .set({ deletedAt: new Date() })
    .where(
      and(
        eq(parties.id, party.id),
        eq(parties.ownerUserId, user.id),
        isNull(parties.deletedAt),
      ),
    );

  revalidateLocalized("/dashboard");
  redirect(localePath(locale, "/dashboard"));
}

const courtMemberSchema = z.object({
  fullName: z.string().trim().min(1, "nameRequired").max(120),
  roleKey: z.string().trim().min(1, "roleRequired"),
  customRoleLabel: z.string().trim().max(80).optional(),
  sponsorshipCategoryKey: z.string().trim().max(80).optional(),
  email: z.union([z.email(), z.literal("")]).optional(),
  phone: z.string().trim().max(40).optional(),
  notes: z.string().trim().max(1000).optional(),
});

function readCourtMemberForm(formData: FormData) {
  return courtMemberSchema.safeParse({
    fullName: formData.get("fullName"),
    roleKey: formData.get("roleKey"),
    customRoleLabel: formData.get("customRoleLabel") ?? "",
    sponsorshipCategoryKey: formData.get("sponsorshipCategoryKey") ?? "",
    email: formData.get("email") ?? "",
    phone: formData.get("phone") ?? "",
    notes: formData.get("notes") ?? "",
  });
}

export async function addCourtMemberAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const { party, t } = await requireActionParty(formData);

  const parsed = readCourtMemberForm(formData);
  if (!parsed.success) {
    return { error: errorText(t, parsed.error.issues) };
  }

  const data = parsed.data;
  if (data.roleKey === "custom" && !data.customRoleLabel) {
    return { error: t.errors.customRoleRequired };
  }

  const db = getDb();

  // Append to the end of the list.
  const [{ next }] = await db
    .select({ next: sql<number>`coalesce(max(${courtMembers.sortOrder}), -1) + 1` })
    .from(courtMembers)
    .where(eq(courtMembers.partyId, party.id));

  await db.insert(courtMembers).values({
    partyId: party.id,
    fullName: data.fullName,
    roleKey: data.roleKey,
    customRoleLabel: data.customRoleLabel || null,
    sponsorshipCategoryKey: data.sponsorshipCategoryKey || null,
    email: data.email || null,
    phone: data.phone || null,
    notes: data.notes || null,
    sortOrder: next,
  });

  revalidateLocalized(`/dashboard/parties/${party.id}/court`);
  revalidateLocalized(`/dashboard/parties/${party.id}`);
  return success();
}

export async function updateCourtMemberAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const memberId = String(formData.get("memberId") ?? "");
  const { party, t } = await requireActionParty(formData);
  if (!isUuid(memberId)) return { error: t.errors.checkForm };

  const parsed = readCourtMemberForm(formData);
  if (!parsed.success) {
    return { error: errorText(t, parsed.error.issues) };
  }

  const data = parsed.data;
  if (data.roleKey === "custom" && !data.customRoleLabel) {
    return { error: t.errors.customRoleRequired };
  }

  await getDb()
    .update(courtMembers)
    .set({
      fullName: data.fullName,
      roleKey: data.roleKey,
      customRoleLabel: data.customRoleLabel || null,
      sponsorshipCategoryKey: data.sponsorshipCategoryKey || null,
      email: data.email || null,
      phone: data.phone || null,
      notes: data.notes || null,
      updatedAt: new Date(),
    })
    // Scoping by partyId is what stops a forged memberId from reaching
    // another owner's record.
    .where(
      and(eq(courtMembers.id, memberId), eq(courtMembers.partyId, party.id)),
    );

  revalidateLocalized(`/dashboard/parties/${party.id}/court`);
  return success();
}

export async function removeCourtMemberAction(
  formData: FormData,
): Promise<void> {
  const memberId = String(formData.get("memberId") ?? "");
  const { party } = await requireActionParty(formData);
  if (!isUuid(memberId)) return;

  await getDb()
    .delete(courtMembers)
    .where(
      and(eq(courtMembers.id, memberId), eq(courtMembers.partyId, party.id)),
    );

  revalidateLocalized(`/dashboard/parties/${party.id}/court`);
  revalidateLocalized(`/dashboard/parties/${party.id}`);
}

export async function reorderCourtMemberAction(
  formData: FormData,
): Promise<void> {
  const memberId = String(formData.get("memberId") ?? "");
  const direction = formData.get("direction") === "up" ? -1 : 1;
  const { party } = await requireActionParty(formData);
  if (!isUuid(memberId)) return;

  const db = getDb();
  const members = await db
    .select({ id: courtMembers.id, sortOrder: courtMembers.sortOrder })
    .from(courtMembers)
    .where(eq(courtMembers.partyId, party.id))
    .orderBy(courtMembers.sortOrder, courtMembers.createdAt);

  const index = members.findIndex((m) => m.id === memberId);
  const target = index + direction;
  if (index === -1 || target < 0 || target >= members.length) return;

  // Rewrite the whole list's ordering. Cheap at court sizes, and it repairs
  // any duplicate or gapped sortOrder values along the way.
  const reordered = [...members];
  [reordered[index], reordered[target]] = [reordered[target], reordered[index]];

  for (const [position, member] of reordered.entries()) {
    await db
      .update(courtMembers)
      .set({ sortOrder: position })
      .where(
        and(
          eq(courtMembers.id, member.id),
          eq(courtMembers.partyId, party.id),
        ),
      );
  }

  revalidateLocalized(`/dashboard/parties/${party.id}/court`);
}
