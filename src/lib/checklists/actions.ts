"use server";

import { and, eq, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

import { getDb } from "@/db";
import { checklistTasks, courtMembers } from "@/db/schema";
import { getSession } from "@/lib/auth/session";
import type { ActionState } from "@/lib/parties/actions";
import { getOwnedParty } from "@/lib/parties/queries";

async function requireOwnedParty(partyId: string) {
  const session = await getSession();
  if (!session) redirect("/login");

  const party = await getOwnedParty(partyId, session.id);
  if (!party) redirect("/dashboard");
  return party;
}

function success(): ActionState {
  return { ok: true, at: Date.now() };
}

const taskSchema = z.object({
  title: z.string().trim().min(1, "Give the task a name.").max(200),
  description: z.string().trim().max(1000).optional(),
  dueDate: z
    .union([z.string().regex(/^\d{4}-\d{2}-\d{2}$/), z.literal("")])
    .optional(),
  assignedCourtMemberId: z.string().trim().optional(),
});

/**
 * Assignment is validated against the party's own court, so a forged member id
 * can't attach someone from another event.
 */
async function resolveAssignee(
  partyId: string,
  candidate: string | undefined,
): Promise<string | null> {
  if (!candidate) return null;

  const rows = await getDb()
    .select({ id: courtMembers.id })
    .from(courtMembers)
    .where(
      and(eq(courtMembers.id, candidate), eq(courtMembers.partyId, partyId)),
    )
    .limit(1);

  return rows[0]?.id ?? null;
}

export async function addTaskAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const partyId = String(formData.get("partyId") ?? "");
  const party = await requireOwnedParty(partyId);

  const parsed = taskSchema.safeParse({
    title: formData.get("title"),
    description: formData.get("description") ?? "",
    dueDate: formData.get("dueDate") ?? "",
    assignedCourtMemberId: formData.get("assignedCourtMemberId") ?? "",
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Check the form." };
  }

  const db = getDb();
  const [{ next }] = await db
    .select({
      next: sql<number>`coalesce(max(${checklistTasks.sortOrder}), -1) + 1`,
    })
    .from(checklistTasks)
    .where(eq(checklistTasks.partyId, party.id));

  await db.insert(checklistTasks).values({
    partyId: party.id,
    title: parsed.data.title,
    description: parsed.data.description || null,
    dueDate: parsed.data.dueDate || null,
    assignedCourtMemberId: await resolveAssignee(
      party.id,
      parsed.data.assignedCourtMemberId,
    ),
    sortOrder: next,
  });

  revalidatePath(`/dashboard/parties/${party.id}/checklist`);
  return success();
}

export async function updateTaskAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const partyId = String(formData.get("partyId") ?? "");
  const taskId = String(formData.get("taskId") ?? "");
  const party = await requireOwnedParty(partyId);

  const parsed = taskSchema.safeParse({
    title: formData.get("title"),
    description: formData.get("description") ?? "",
    dueDate: formData.get("dueDate") ?? "",
    assignedCourtMemberId: formData.get("assignedCourtMemberId") ?? "",
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Check the form." };
  }

  await getDb()
    .update(checklistTasks)
    .set({
      title: parsed.data.title,
      description: parsed.data.description || null,
      dueDate: parsed.data.dueDate || null,
      assignedCourtMemberId: await resolveAssignee(
        party.id,
        parsed.data.assignedCourtMemberId,
      ),
      updatedAt: new Date(),
    })
    .where(
      and(eq(checklistTasks.id, taskId), eq(checklistTasks.partyId, party.id)),
    );

  revalidatePath(`/dashboard/parties/${party.id}/checklist`);
  return success();
}

export async function toggleTaskAction(formData: FormData): Promise<void> {
  const partyId = String(formData.get("partyId") ?? "");
  const taskId = String(formData.get("taskId") ?? "");
  const complete = formData.get("complete") === "true";
  const party = await requireOwnedParty(partyId);

  await getDb()
    .update(checklistTasks)
    .set({
      isComplete: complete,
      completedAt: complete ? new Date() : null,
      updatedAt: new Date(),
    })
    .where(
      and(eq(checklistTasks.id, taskId), eq(checklistTasks.partyId, party.id)),
    );

  revalidatePath(`/dashboard/parties/${party.id}/checklist`);
  revalidatePath(`/dashboard/parties/${party.id}`);
}

export async function removeTaskAction(formData: FormData): Promise<void> {
  const partyId = String(formData.get("partyId") ?? "");
  const taskId = String(formData.get("taskId") ?? "");
  const party = await requireOwnedParty(partyId);

  await getDb()
    .delete(checklistTasks)
    .where(
      and(eq(checklistTasks.id, taskId), eq(checklistTasks.partyId, party.id)),
    );

  revalidatePath(`/dashboard/parties/${party.id}/checklist`);
  revalidatePath(`/dashboard/parties/${party.id}`);
}

export async function reorderTaskAction(formData: FormData): Promise<void> {
  const partyId = String(formData.get("partyId") ?? "");
  const taskId = String(formData.get("taskId") ?? "");
  const direction = formData.get("direction") === "up" ? -1 : 1;
  const party = await requireOwnedParty(partyId);

  const db = getDb();
  const tasks = await db
    .select({ id: checklistTasks.id })
    .from(checklistTasks)
    .where(eq(checklistTasks.partyId, party.id))
    .orderBy(checklistTasks.sortOrder, checklistTasks.id);

  const index = tasks.findIndex((t) => t.id === taskId);
  const target = index + direction;
  if (index === -1 || target < 0 || target >= tasks.length) return;

  // Rewriting the whole ordering also repairs duplicate or gapped values.
  const reordered = [...tasks];
  [reordered[index], reordered[target]] = [reordered[target], reordered[index]];

  for (const [position, task] of reordered.entries()) {
    await db
      .update(checklistTasks)
      .set({ sortOrder: position })
      .where(
        and(
          eq(checklistTasks.id, task.id),
          eq(checklistTasks.partyId, party.id),
        ),
      );
  }

  revalidatePath(`/dashboard/parties/${party.id}/checklist`);
}
