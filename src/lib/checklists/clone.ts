import { and, asc, eq } from "drizzle-orm";

import {
  checklistTasks,
  checklistTemplateTasks,
  checklistTemplates,
} from "@/db/schema";
import type { Db } from "@/db/seed/types";
import type { Locale } from "@/i18n/config";

import { dueDateFor } from "./dates";

/**
 * Copies the default template for an event type into a party.
 *
 * The copy is a snapshot, not a reference: editing a template afterwards never
 * mutates a party that already cloned it, and a party can freely delete or
 * rewrite any task.
 *
 * Safe to call more than once — a party that already has tasks is left alone,
 * so a retried party creation can't produce a doubled checklist.
 */
export async function cloneDefaultChecklist(
  db: Db,
  party: {
    id: string;
    eventType: "wedding" | "quinceanera";
    eventDate: string | null;
    locale?: Locale;
  },
): Promise<number> {
  const existing = await db
    .select({ id: checklistTasks.id })
    .from(checklistTasks)
    .where(eq(checklistTasks.partyId, party.id))
    .limit(1);

  if (existing.length > 0) return 0;

  const [template] = await db
    .select({ id: checklistTemplates.id })
    .from(checklistTemplates)
    .where(
      and(
        eq(checklistTemplates.eventType, party.eventType),
        eq(checklistTemplates.isDefault, true),
      ),
    )
    .limit(1);

  // No seeded template is not an error — the party just starts empty.
  if (!template) return 0;

  const tasks = await db
    .select({
      id: checklistTemplateTasks.id,
      title: checklistTemplateTasks.title,
      description: checklistTemplateTasks.description,
      titleEs: checklistTemplateTasks.titleEs,
      descriptionEs: checklistTemplateTasks.descriptionEs,
      category: checklistTemplateTasks.category,
      monthsBefore: checklistTemplateTasks.monthsBefore,
      sortOrder: checklistTemplateTasks.sortOrder,
    })
    .from(checklistTemplateTasks)
    .where(eq(checklistTemplateTasks.templateId, template.id))
    .orderBy(asc(checklistTemplateTasks.sortOrder));

  if (tasks.length === 0) return 0;
  const spanish = party.locale === "es";

  await db.insert(checklistTasks).values(
    tasks.map((task) => ({
      partyId: party.id,
      title: spanish && task.titleEs ? task.titleEs : task.title,
      description:
        spanish && task.descriptionEs ? task.descriptionEs : task.description,
      category: task.category,
      monthsBefore: task.monthsBefore,
      dueDate: dueDateFor(party.eventDate, task.monthsBefore),
      sortOrder: task.sortOrder,
      sourceTemplateTaskId: task.id,
    })),
  );

  return tasks.length;
}

/**
 * Recomputes due dates after the event date moves.
 *
 * Only tasks still carrying their original milestone are shifted — a date the
 * owner set by hand is theirs, and silently overwriting it would be worse than
 * leaving it stale.
 */
export async function reschedule(
  db: Db,
  party: { id: string; eventDate: string | null },
): Promise<void> {
  const tasks = await db
    .select({
      id: checklistTasks.id,
      monthsBefore: checklistTasks.monthsBefore,
      sourceTemplateTaskId: checklistTasks.sourceTemplateTaskId,
    })
    .from(checklistTasks)
    .where(eq(checklistTasks.partyId, party.id));

  for (const task of tasks) {
    if (task.monthsBefore === null || !task.sourceTemplateTaskId) continue;

    await db
      .update(checklistTasks)
      .set({ dueDate: dueDateFor(party.eventDate, task.monthsBefore) })
      .where(
        and(
          eq(checklistTasks.id, task.id),
          eq(checklistTasks.partyId, party.id),
        ),
      );
  }
}
