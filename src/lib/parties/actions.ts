"use server";

import { and, eq, isNull, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

import { getDb } from "@/db";
import { courtMembers, parties } from "@/db/schema";
import { getSession } from "@/lib/auth/session";
import { cloneDefaultChecklist, reschedule } from "@/lib/checklists/clone";
import { generateSecretToken, slugWithSuffix } from "@/lib/tokens";

import { getOwnedParty } from "./queries";

/**
 * Every action starts here. Ownership is re-derived from the session cookie on
 * the server — a party id in a form body is a request, never a claim.
 */
async function requireUserId(): Promise<string> {
  const session = await getSession();
  if (!session) redirect("/login");
  return session.id;
}

async function requireOwnedParty(partyId: string) {
  const userId = await requireUserId();
  const party = await getOwnedParty(partyId, userId);
  if (!party) redirect("/dashboard");
  return { userId, party };
}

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
  name: z.string().trim().min(1, "Give your event a name.").max(120),
  eventType: eventTypeSchema,
  eventDate: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Use a valid date.")
    .optional()
    .or(z.literal("")),
  eventLocation: z.string().trim().max(200).optional(),
  notes: z.string().trim().max(2000).optional(),
});

function readPartyForm(formData: FormData) {
  return partySchema.safeParse({
    name: formData.get("name"),
    eventType: formData.get("eventType"),
    eventDate: formData.get("eventDate") ?? "",
    eventLocation: formData.get("eventLocation") ?? "",
    notes: formData.get("notes") ?? "",
  });
}

export async function createPartyAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const userId = await requireUserId();

  const parsed = readPartyForm(formData);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Check the form." };
  }

  const { name, eventType, eventDate, eventLocation, notes } = parsed.data;

  const created = await getDb()
    .insert(parties)
    .values({
      ownerUserId: userId,
      name,
      eventType,
      eventDate: eventDate ? eventDate : null,
      eventLocation: eventLocation || null,
      notes: notes || null,
      slug: slugWithSuffix(name),
      inviteToken: generateSecretToken(16),
    })
    .returning({ id: parties.id });

  // Every new party starts with the milestone checklist for its event type.
  await cloneDefaultChecklist(getDb(), {
    id: created[0].id,
    eventType,
    eventDate: eventDate || null,
  });

  revalidatePath("/dashboard");
  redirect(`/dashboard/parties/${created[0].id}`);
}

export async function updatePartyAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const partyId = String(formData.get("partyId") ?? "");
  const { party } = await requireOwnedParty(partyId);

  const parsed = readPartyForm(formData);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Check the form." };
  }

  const { name, eventType, eventDate, eventLocation, notes } = parsed.data;

  await getDb()
    .update(parties)
    .set({
      name,
      eventType,
      eventDate: eventDate ? eventDate : null,
      eventLocation: eventLocation || null,
      notes: notes || null,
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

  revalidatePath(`/dashboard/parties/${party.id}`);
  revalidatePath(`/dashboard/parties/${party.id}/checklist`);
  revalidatePath("/dashboard");
  return success();
}

export async function deletePartyAction(formData: FormData): Promise<void> {
  const partyId = String(formData.get("partyId") ?? "");
  const { userId, party } = await requireOwnedParty(partyId);

  // Soft delete: a party carries guest replies we should not destroy outright.
  await getDb()
    .update(parties)
    .set({ deletedAt: new Date() })
    .where(
      and(
        eq(parties.id, party.id),
        eq(parties.ownerUserId, userId),
        isNull(parties.deletedAt),
      ),
    );

  revalidatePath("/dashboard");
  redirect("/dashboard");
}

const courtMemberSchema = z.object({
  fullName: z.string().trim().min(1, "A name is required.").max(120),
  roleKey: z.string().trim().min(1, "Pick a role."),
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
  const partyId = String(formData.get("partyId") ?? "");
  const { party } = await requireOwnedParty(partyId);

  const parsed = readCourtMemberForm(formData);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Check the form." };
  }

  const data = parsed.data;
  if (data.roleKey === "custom" && !data.customRoleLabel) {
    return { error: "Name the custom role." };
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

  revalidatePath(`/dashboard/parties/${party.id}/court`);
  revalidatePath(`/dashboard/parties/${party.id}`);
  return success();
}

export async function updateCourtMemberAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const partyId = String(formData.get("partyId") ?? "");
  const memberId = String(formData.get("memberId") ?? "");
  const { party } = await requireOwnedParty(partyId);

  const parsed = readCourtMemberForm(formData);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Check the form." };
  }

  const data = parsed.data;
  if (data.roleKey === "custom" && !data.customRoleLabel) {
    return { error: "Name the custom role." };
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

  revalidatePath(`/dashboard/parties/${party.id}/court`);
  return success();
}

export async function removeCourtMemberAction(
  formData: FormData,
): Promise<void> {
  const partyId = String(formData.get("partyId") ?? "");
  const memberId = String(formData.get("memberId") ?? "");
  const { party } = await requireOwnedParty(partyId);

  await getDb()
    .delete(courtMembers)
    .where(
      and(eq(courtMembers.id, memberId), eq(courtMembers.partyId, party.id)),
    );

  revalidatePath(`/dashboard/parties/${party.id}/court`);
  revalidatePath(`/dashboard/parties/${party.id}`);
}

export async function reorderCourtMemberAction(
  formData: FormData,
): Promise<void> {
  const partyId = String(formData.get("partyId") ?? "");
  const memberId = String(formData.get("memberId") ?? "");
  const direction = formData.get("direction") === "up" ? -1 : 1;
  const { party } = await requireOwnedParty(partyId);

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

  revalidatePath(`/dashboard/parties/${party.id}/court`);
}
