import {
  boolean,
  date,
  index,
  integer,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

import { eventTypeEnum } from "./enums";
import { courtMembers, parties } from "./party";

export const checklistTemplates = pgTable("checklist_templates", {
  id: uuid("id").primaryKey().defaultRandom(),
  eventType: eventTypeEnum("event_type").notNull(),
  name: text("name").notNull(),
  description: text("description"),
  /** The template cloned automatically on party creation. */
  isDefault: boolean("is_default").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const checklistTemplateTasks = pgTable(
  "checklist_template_tasks",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    templateId: uuid("template_id")
      .notNull()
      .references(() => checklistTemplates.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    description: text("description"),
    titleEs: text("title_es"),
    descriptionEs: text("description_es"),
    /** e.g. "venue", "attire", "flowers", "photography". */
    category: text("category"),
    /** Milestone offset: 12, 9, 6, 3, 1 months before the event. */
    monthsBefore: integer("months_before"),
    sortOrder: integer("sort_order").notNull().default(0),
  },
  (t) => [index("checklist_template_tasks_template_id_idx").on(t.templateId)],
);

/**
 * Per-party checklist, cloned from a template at party creation and fully
 * independent thereafter — editing a template never mutates an existing party.
 */
export const checklistTasks = pgTable(
  "checklist_tasks",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    partyId: uuid("party_id")
      .notNull()
      .references(() => parties.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    description: text("description"),
    category: text("category"),
    monthsBefore: integer("months_before"),
    /** Derived at clone time as eventDate - monthsBefore months; editable. */
    dueDate: date("due_date"),
    isComplete: boolean("is_complete").notNull().default(false),
    completedAt: timestamp("completed_at", { withTimezone: true }),
    sortOrder: integer("sort_order").notNull().default(0),
    /** Removing a court member must not delete her tasks. */
    assignedCourtMemberId: uuid("assigned_court_member_id").references(
      () => courtMembers.id,
      { onDelete: "set null" },
    ),
    sourceTemplateTaskId: uuid("source_template_task_id").references(
      () => checklistTemplateTasks.id,
      { onDelete: "set null" },
    ),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index("checklist_tasks_party_id_idx").on(t.partyId),
    index("checklist_tasks_due_date_idx").on(t.partyId, t.dueDate),
  ],
);
