import { z } from "zod";

const cents = z.number().int().min(0).max(1_000_000_000);

/** What a free tool hands over when someone saves it to an account. */
export const planningDraftSchema = z.object({
  tool: z.enum(["padrino-list", "budget-calculator", "planning-timeline"]),
  eventType: z.enum(["quinceanera", "wedding"]),
  eventDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .nullable()
    .default(null),
  totalCents: cents.nullable().default(null),
  lines: z
    .array(
      z.object({ name: z.string().trim().min(1).max(120), estimateCents: cents }),
    )
    .max(40)
    .default([]),
  sponsors: z
    .array(
      z.object({
        /** Null for something the family added themselves. */
        key: z.string().max(60).nullable(),
        title: z.string().trim().min(1).max(140),
        name: z.string().trim().max(120).default(""),
      }),
    )
    .max(60)
    .default([]),
});

export type PlanningDraft = z.infer<typeof planningDraftSchema>;
export type PlanningDraftInput = z.input<typeof planningDraftSchema>;
