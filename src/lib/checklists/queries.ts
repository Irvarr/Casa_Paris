import "server-only";
import { asc, eq } from "drizzle-orm";

import { getDb } from "@/db";
import { checklistTasks, courtMembers } from "@/db/schema";
import type { Db } from "@/db/seed/types";

export interface ChecklistTask {
  id: string;
  title: string;
  description: string | null;
  category: string | null;
  monthsBefore: number | null;
  dueDate: string | null;
  isComplete: boolean;
  sortOrder: number;
  assignedCourtMemberId: string | null;
  assigneeName: string | null;
}

export interface ChecklistProgress {
  total: number;
  complete: number;
  /** Incomplete tasks whose due date has already passed. */
  overdue: number;
}

export async function listChecklistTasks(
  partyId: string,
  injected?: Db,
): Promise<ChecklistTask[]> {
  const db = injected ?? getDb();

  return db
    .select({
      id: checklistTasks.id,
      title: checklistTasks.title,
      description: checklistTasks.description,
      category: checklistTasks.category,
      monthsBefore: checklistTasks.monthsBefore,
      dueDate: checklistTasks.dueDate,
      isComplete: checklistTasks.isComplete,
      sortOrder: checklistTasks.sortOrder,
      assignedCourtMemberId: checklistTasks.assignedCourtMemberId,
      assigneeName: courtMembers.fullName,
    })
    .from(checklistTasks)
    .leftJoin(
      courtMembers,
      eq(courtMembers.id, checklistTasks.assignedCourtMemberId),
    )
    .where(eq(checklistTasks.partyId, partyId))
    .orderBy(asc(checklistTasks.sortOrder), asc(checklistTasks.id));
}

export function summarizeChecklist(
  tasks: ChecklistTask[],
  today = new Date(),
): ChecklistProgress {
  // Compare as calendar dates so a task due today is never "overdue".
  const todayIso = today.toISOString().slice(0, 10);

  let complete = 0;
  let overdue = 0;

  for (const task of tasks) {
    if (task.isComplete) {
      complete += 1;
      continue;
    }
    if (task.dueDate && task.dueDate < todayIso) overdue += 1;
  }

  return { total: tasks.length, complete, overdue };
}

/** Court members offered as assignees. */
export async function listAssignees(
  partyId: string,
  injected?: Db,
): Promise<{ id: string; fullName: string }[]> {
  const db = injected ?? getDb();

  return db
    .select({ id: courtMembers.id, fullName: courtMembers.fullName })
    .from(courtMembers)
    .where(eq(courtMembers.partyId, partyId))
    .orderBy(asc(courtMembers.sortOrder), asc(courtMembers.fullName));
}
