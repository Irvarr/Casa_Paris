"use server";

import { and, eq, sql } from "drizzle-orm";
import { z } from "zod";

import { getDb } from "@/db";
import { checklistTasks, courtMembers } from "@/db/schema";
import { errorText } from "@/i18n/action";
import { requireActionParty } from "@/lib/auth/require";
import { isUuid } from "@/lib/ids";
import type { ActionState } from "@/lib/parties/actions";
import { revalidateLocalized } from "@/lib/revalidate";

function success(): ActionState {
  return { ok: true, at: Date.now() };
}

const taskSchema = z.object({
  title: z.string().trim().min(1, "taskRequired").max(200),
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
  if (!isUuid(candidate)) return null;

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
  const { party, t } = await requireActionParty(formData);

  const parsed = taskSchema.safeParse({
    title: formData.get("title"),
    description: formData.get("description") ?? "",
    dueDate: formData.get("dueDate") ?? "",
    assignedCourtMemberId: formData.get("assignedCourtMemberId") ?? "",
  });

  if (!parsed.success) {
    return { error: errorText(t, parsed.error.issues) };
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

  revalidateLocalized(`/dashboard/parties/${party.id}/checklist`);
  return success();
}

export async function updateTaskAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const taskId = String(formData.get("taskId") ?? "");
  const { party, t } = await requireActionParty(formData);
  if (!isUuid(taskId)) return { error: t.errors.checkForm };

  const parsed = taskSchema.safeParse({
    title: formData.get("title"),
    description: formData.get("description") ?? "",
    dueDate: formData.get("dueDate") ?? "",
    assignedCourtMemberId: formData.get("assignedCourtMemberId") ?? "",
  });

  if (!parsed.success) {
    return { error: errorText(t, parsed.error.issues) };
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

  revalidateLocalized(`/dashboard/parties/${party.id}/checklist`);
  return success();
}

export async function toggleTaskAction(formData: FormData): Promise<void> {
  const taskId = String(formData.get("taskId") ?? "");
  const complete = formData.get("complete") === "true";
  const { party } = await requireActionParty(formData);
  if (!isUuid(taskId)) return;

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

  revalidateLocalized(`/dashboard/parties/${party.id}/checklist`);
  revalidateLocalized(`/dashboard/parties/${party.id}`);
}

export async function removeTaskAction(formData: FormData): Promise<void> {
  const taskId = String(formData.get("taskId") ?? "");
  const { party } = await requireActionParty(formData);
  if (!isUuid(taskId)) return;

  await getDb()
    .delete(checklistTasks)
    .where(
      and(eq(checklistTasks.id, taskId), eq(checklistTasks.partyId, party.id)),
    );

  revalidateLocalized(`/dashboard/parties/${party.id}/checklist`);
  revalidateLocalized(`/dashboard/parties/${party.id}`);
}

export async function reorderTaskAction(formData: FormData): Promise<void> {
  const taskId = String(formData.get("taskId") ?? "");
  const direction = formData.get("direction") === "up" ? -1 : 1;
  const { party } = await requireActionParty(formData);
  if (!isUuid(taskId)) return;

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

  revalidateLocalized(`/dashboard/parties/${party.id}/checklist`);
}
