import { z } from "zod";

/**
 * The quiz content contract.
 *
 * This schema is the interface handed to the separate quiz-generator tool: if a
 * blob parses here, this app can render and score it. Content is stored as
 * JSONB, so adding a field never requires a migration.
 *
 * Deliberate differences from the earlier `brand-quiz-template` format:
 *
 *  - `archetypes` is explicit. In the old format an archetype existed only by
 *    appearing as a key in some answer's `weights`, so typos silently created
 *    phantom archetypes and orphans had to be absorbed into an unrelated result
 *    via a `resultMapping` hack. Here every weight key must be declared.
 *  - `tieBreak` makes tie resolution deterministic instead of depending on JS
 *    object key insertion order.
 *  - Each archetype is claimed by exactly one outcome, so resolution is total
 *    and unambiguous — no fallback to "the first outcome".
 */

const keySchema = z
  .string()
  .min(1)
  .max(64)
  .regex(
    /^[a-z0-9][a-z0-9_-]*$/,
    "must be lowercase alphanumeric with underscores or hyphens",
  );

export const archetypeSchema = z.object({
  key: keySchema,
  label: z.string().min(1),
});

export const quizOptionSchema = z.object({
  id: keySchema,
  text: z.string().min(1),
  /** archetypeKey -> weight contributed when this option is chosen. */
  weights: z.record(keySchema, z.number().int().min(0).max(100)),
});

export const quizQuestionSchema = z.object({
  id: keySchema,
  text: z.string().min(1),
  subtext: z.string().optional(),
  options: z.array(quizOptionSchema).min(2),
});

export const outcomeLinkSchema = z.object({
  label: z.string().min(1),
  url: z.url(),
  /**
   * Shopify linkage is data, not schema — this is what lets the result screen
   * point at a collection today and a product/cart permalink later without a
   * migration.
   */
  kind: z
    .enum(["shopify_collection", "shopify_product", "external"])
    .default("external"),
});

export const quizOutcomeSchema = z.object({
  key: keySchema,
  title: z.string().min(1),
  description: z.string().min(1),
  imageUrl: z.union([z.url(), z.literal("")]).optional(),
  /** Which archetypes resolve to this outcome. Must be non-empty. */
  archetypeKeys: z.array(keySchema).min(1),
  links: z.array(outcomeLinkSchema).default([]),
  /**
   * Shop collection whose products suit this result. Shown on the result page
   * when it has products, so a quiz can be written before the shop is stocked.
   */
  shopCollection: keySchema.optional(),
});

function findDuplicates(values: string[]): string[] {
  const seen = new Set<string>();
  const dupes = new Set<string>();
  for (const value of values) {
    if (seen.has(value)) dupes.add(value);
    seen.add(value);
  }
  return [...dupes];
}

export const quizContentSchema = z
  .object({
    version: z.literal(1),
    archetypes: z.array(archetypeSchema).min(2),
    questions: z.array(quizQuestionSchema).min(1),
    outcomes: z.array(quizOutcomeSchema).min(1),
    /** Total order over archetype keys, consulted only on a tied top score. */
    tieBreak: z.array(keySchema).min(1),
  })
  .superRefine((content, ctx) => {
    const archetypeKeys = content.archetypes.map((a) => a.key);
    const known = new Set(archetypeKeys);

    const dupeArchetypes = findDuplicates(archetypeKeys);
    if (dupeArchetypes.length > 0) {
      ctx.addIssue({
        code: "custom",
        path: ["archetypes"],
        message: `duplicate archetype keys: ${dupeArchetypes.join(", ")}`,
      });
    }

    const dupeQuestions = findDuplicates(content.questions.map((q) => q.id));
    if (dupeQuestions.length > 0) {
      ctx.addIssue({
        code: "custom",
        path: ["questions"],
        message: `duplicate question ids: ${dupeQuestions.join(", ")}`,
      });
    }

    content.questions.forEach((question, qi) => {
      const dupeOptions = findDuplicates(question.options.map((o) => o.id));
      if (dupeOptions.length > 0) {
        ctx.addIssue({
          code: "custom",
          path: ["questions", qi, "options"],
          message: `duplicate option ids: ${dupeOptions.join(", ")}`,
        });
      }

      question.options.forEach((option, oi) => {
        for (const weightKey of Object.keys(option.weights)) {
          if (!known.has(weightKey)) {
            ctx.addIssue({
              code: "custom",
              path: ["questions", qi, "options", oi, "weights", weightKey],
              message: `unknown archetype "${weightKey}" — declare it in archetypes`,
            });
          }
        }
      });
    });

    const dupeOutcomes = findDuplicates(content.outcomes.map((o) => o.key));
    if (dupeOutcomes.length > 0) {
      ctx.addIssue({
        code: "custom",
        path: ["outcomes"],
        message: `duplicate outcome keys: ${dupeOutcomes.join(", ")}`,
      });
    }

    // Every archetype must resolve to exactly one outcome.
    const claimedBy = new Map<string, string[]>();
    content.outcomes.forEach((outcome, oi) => {
      outcome.archetypeKeys.forEach((key, ki) => {
        if (!known.has(key)) {
          ctx.addIssue({
            code: "custom",
            path: ["outcomes", oi, "archetypeKeys", ki],
            message: `unknown archetype "${key}"`,
          });
          return;
        }
        claimedBy.set(key, [...(claimedBy.get(key) ?? []), outcome.key]);
      });
    });

    for (const key of known) {
      const claims = claimedBy.get(key) ?? [];
      if (claims.length === 0) {
        ctx.addIssue({
          code: "custom",
          path: ["outcomes"],
          message: `archetype "${key}" is not claimed by any outcome`,
        });
      } else if (claims.length > 1) {
        ctx.addIssue({
          code: "custom",
          path: ["outcomes"],
          message: `archetype "${key}" is claimed by multiple outcomes: ${claims.join(", ")}`,
        });
      }
    }

    // tieBreak must be a permutation of the archetype keys.
    const dupeTieBreak = findDuplicates(content.tieBreak);
    if (dupeTieBreak.length > 0) {
      ctx.addIssue({
        code: "custom",
        path: ["tieBreak"],
        message: `duplicate entries: ${dupeTieBreak.join(", ")}`,
      });
    }
    const tieBreakSet = new Set(content.tieBreak);
    for (const key of content.tieBreak) {
      if (!known.has(key)) {
        ctx.addIssue({
          code: "custom",
          path: ["tieBreak"],
          message: `unknown archetype "${key}"`,
        });
      }
    }
    for (const key of known) {
      if (!tieBreakSet.has(key)) {
        ctx.addIssue({
          code: "custom",
          path: ["tieBreak"],
          message: `archetype "${key}" is missing — tieBreak must cover every archetype`,
        });
      }
    }
  });

export type Archetype = z.infer<typeof archetypeSchema>;
export type QuizOption = z.infer<typeof quizOptionSchema>;
export type QuizQuestion = z.infer<typeof quizQuestionSchema>;
export type OutcomeLink = z.infer<typeof outcomeLinkSchema>;
export type QuizOutcome = z.infer<typeof quizOutcomeSchema>;
export type QuizContent = z.infer<typeof quizContentSchema>;

/** questionId -> optionId */
export const quizAnswersSchema = z.record(z.string(), z.string());
export type QuizAnswers = z.infer<typeof quizAnswersSchema>;

export function parseQuizContent(value: unknown): QuizContent {
  return quizContentSchema.parse(value);
}

export function safeParseQuizContent(value: unknown) {
  return quizContentSchema.safeParse(value);
}
