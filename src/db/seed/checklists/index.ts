import { eq } from "drizzle-orm";

import { checklistTemplateTasks, checklistTemplates } from "@/db/schema";
import type { Seeder } from "../types";

interface TemplateTask {
  title: string;
  description?: string;
  category: string;
  monthsBefore: number;
}

/**
 * Default milestone checklists, counting back from the event.
 *
 * These are starting points, not prescriptions — every task is editable once
 * it's cloned into a party, and the clone is fully independent of the template.
 */
const weddingTasks: TemplateTask[] = [
  // --- 12 months out ---------------------------------------------------
  { title: "Set your overall budget", category: "planning", monthsBefore: 12 },
  { title: "Draft a rough guest count", description: "Even a range helps — venue size and catering both key off it.", category: "guests", monthsBefore: 12 },
  { title: "Pick a date (and a backup)", category: "planning", monthsBefore: 12 },
  { title: "Tour and book your venue", category: "venue", monthsBefore: 12 },
  { title: "Book the officiant", category: "ceremony", monthsBefore: 12 },
  { title: "Start looking at dresses", description: "Gowns often need 6–8 months for ordering and alterations.", category: "attire", monthsBefore: 12 },

  // --- 9 months out ----------------------------------------------------
  { title: "Order your wedding dress", category: "attire", monthsBefore: 9 },
  { title: "Book the photographer and videographer", category: "photography", monthsBefore: 9 },
  { title: "Book catering", category: "food", monthsBefore: 9 },
  { title: "Book music — DJ or band", category: "music", monthsBefore: 9 },
  { title: "Choose your wedding party", category: "court", monthsBefore: 9 },
  { title: "Send save-the-dates", category: "guests", monthsBefore: 9 },

  // --- 6 months out ----------------------------------------------------
  { title: "Book the florist", category: "flowers", monthsBefore: 6 },
  { title: "Order the cake", category: "food", monthsBefore: 6 },
  { title: "Choose wedding party attire", category: "attire", monthsBefore: 6 },
  { title: "Book transportation", category: "logistics", monthsBefore: 6 },
  { title: "Reserve hotel blocks for out-of-town guests", category: "guests", monthsBefore: 6 },
  { title: "Plan the honeymoon", category: "planning", monthsBefore: 6 },

  // --- 3 months out ----------------------------------------------------
  { title: "Finalize the guest list", category: "guests", monthsBefore: 3 },
  { title: "Send invitations", description: "Aim for replies about a month before the day.", category: "guests", monthsBefore: 3 },
  { title: "First dress fitting", category: "attire", monthsBefore: 3 },
  { title: "Order rings", category: "ceremony", monthsBefore: 3 },
  { title: "Write your vows", category: "ceremony", monthsBefore: 3 },
  { title: "Confirm the ceremony details with your officiant", category: "ceremony", monthsBefore: 3 },

  // --- 1 month out -----------------------------------------------------
  { title: "Chase up missing RSVPs", category: "guests", monthsBefore: 1 },
  { title: "Give final headcount to catering", category: "food", monthsBefore: 1 },
  { title: "Final dress fitting", category: "attire", monthsBefore: 1 },
  { title: "Make the seating chart", category: "guests", monthsBefore: 1 },
  { title: "Confirm every vendor's arrival time", category: "logistics", monthsBefore: 1 },
  { title: "Rehearsal and rehearsal dinner", category: "ceremony", monthsBefore: 1 },
  { title: "Prepare final payments and tips", category: "planning", monthsBefore: 1 },
];

const quinceaneraTasks: TemplateTask[] = [
  // --- 12 months out ---------------------------------------------------
  { title: "Set your budget", category: "planning", monthsBefore: 12 },
  { title: "Pick the date", category: "planning", monthsBefore: 12 },
  { title: "Ask your padrinos and madrinas", description: "Sponsors traditionally cover specific items — dress, cake, tiara, última muñeca.", category: "court", monthsBefore: 12 },
  { title: "Book the salón or venue", category: "venue", monthsBefore: 12 },
  { title: "Talk to your church about the misa", category: "ceremony", monthsBefore: 12 },
  { title: "Draft the guest list", category: "guests", monthsBefore: 12 },

  // --- 9 months out ----------------------------------------------------
  { title: "Choose your chambelanes and damas", category: "court", monthsBefore: 9 },
  { title: "Start shopping for your dress", category: "attire", monthsBefore: 9 },
  { title: "Book the photographer and videographer", category: "photography", monthsBefore: 9 },
  { title: "Book music — DJ, mariachi, or banda", category: "music", monthsBefore: 9 },
  { title: "Book catering", category: "food", monthsBefore: 9 },
  { title: "Choose a choreographer for the vals", category: "music", monthsBefore: 9 },

  // --- 6 months out ----------------------------------------------------
  { title: "Order your dress", category: "attire", monthsBefore: 6 },
  { title: "Choose the court's attire", category: "attire", monthsBefore: 6 },
  { title: "Order the cake", category: "food", monthsBefore: 6 },
  { title: "Book the florist and decorations", category: "flowers", monthsBefore: 6 },
  { title: "Start vals and surprise dance rehearsals", category: "music", monthsBefore: 6 },
  { title: "Order the ceremonial items", description: "Tiara, última muñeca, zapatillas, cojines, medalla, ramo.", category: "ceremony", monthsBefore: 6 },

  // --- 3 months out ----------------------------------------------------
  { title: "Finalize the guest list", category: "guests", monthsBefore: 3 },
  { title: "Send invitations", category: "guests", monthsBefore: 3 },
  { title: "First dress fitting", category: "attire", monthsBefore: 3 },
  { title: "Confirm the misa details with the church", category: "ceremony", monthsBefore: 3 },
  { title: "Book hair and makeup", category: "beauty", monthsBefore: 3 },
  { title: "Book transportation — limo or classic car", category: "logistics", monthsBefore: 3 },

  // --- 1 month out -----------------------------------------------------
  { title: "Chase up missing RSVPs", category: "guests", monthsBefore: 1 },
  { title: "Give final headcount to catering", category: "food", monthsBefore: 1 },
  { title: "Final dress fitting", category: "attire", monthsBefore: 1 },
  { title: "Full court rehearsal", category: "court", monthsBefore: 1 },
  { title: "Make the seating chart", category: "guests", monthsBefore: 1 },
  { title: "Confirm every vendor's arrival time", category: "logistics", monthsBefore: 1 },
  { title: "Prepare final payments and thank-you gifts for padrinos", category: "planning", monthsBefore: 1 },
];

const templates = [
  {
    eventType: "wedding" as const,
    name: "Wedding planning checklist",
    description: "Standard milestones from twelve months out to the week of.",
    tasks: weddingTasks,
  },
  {
    eventType: "quinceanera" as const,
    name: "Quinceañera planning checklist",
    description:
      "Milestones for the misa, the court, the vals, and the celebration.",
    tasks: quinceaneraTasks,
  },
];

/**
 * Idempotent: an existing default template for an event type is left alone, so
 * re-seeding never duplicates tasks or overwrites edits.
 */
export const checklistSeeder: Seeder = {
  name: "checklist templates",
  async run(db) {
    for (const template of templates) {
      const existing = await db
        .select({ id: checklistTemplates.id })
        .from(checklistTemplates)
        .where(eq(checklistTemplates.eventType, template.eventType))
        .limit(1);

      if (existing.length > 0) continue;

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
          description: task.description ?? null,
          category: task.category,
          monthsBefore: task.monthsBefore,
          sortOrder: index,
        })),
      );
    }
  },
};
