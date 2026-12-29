import { and, eq, isNull } from "drizzle-orm";

import { checklistTemplateTasks, checklistTemplates } from "@/db/schema";
import { checklistTemplateData, taskSpanish } from "@/lib/planning/tasks";
import type { Db, Seeder } from "../types";

/** Fills in Spanish on templates seeded before it existed; edits are kept. */
async function addMissingTranslations(db: Db, templateId: string) {
  const untranslated = await db
    .select({
      id: checklistTemplateTasks.id,
      title: checklistTemplateTasks.title,
      description: checklistTemplateTasks.description,
    })
    .from(checklistTemplateTasks)
    .where(
      and(
        eq(checklistTemplateTasks.templateId, templateId),
        isNull(checklistTemplateTasks.titleEs),
      ),
    );

  for (const task of untranslated) {
    if (!taskSpanish[task.title]) continue;
    await db
      .update(checklistTemplateTasks)
      .set({
        titleEs: taskSpanish[task.title],
        descriptionEs: task.description
          ? (taskSpanish[task.description] ?? null)
          : null,
      })
      .where(eq(checklistTemplateTasks.id, task.id));
  }
}

/**
 * Idempotent: an existing default template for an event type is left alone, so
 * re-seeding never duplicates tasks or overwrites edits.
 */
export const checklistSeeder: Seeder = {
  name: "checklist templates",
  async run(db) {
    for (const template of checklistTemplateData) {
      const existing = await db
        .select({ id: checklistTemplates.id })
        .from(checklistTemplates)
        .where(eq(checklistTemplates.eventType, template.eventType))
        .limit(1);

      if (existing.length > 0) {
        await addMissingTranslations(db, existing[0].id);
        continue;
      }

      const [created] = await db
        .insert(checklistTemplates)
        .values({
          eventType: template.eventType,
          name: template.name,
          description: template.description,
          isDefault: true,
        })
        .returning({ id: checklistTemplates.id });

      await db.insert(checklistTemplateTasks).values(
        template.tasks.map((task, index) => ({
          templateId: created.id,
          title: task.title,
          titleEs: taskSpanish[task.title] ?? null,
          description: task.description ?? null,
          descriptionEs: task.description
            ? (taskSpanish[task.description] ?? null)
            : null,
          category: task.category,
          monthsBefore: task.monthsBefore,
          sortOrder: index,
        })),
      );
    }
  },
};
