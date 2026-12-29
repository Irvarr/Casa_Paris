import { z } from "zod";

import { badLinks } from "./inline";

/**
 * The article contract. A content tool that produces JSON matching this can
 * submit drafts to `POST /api/content/articles`; `GET /api/content/schema`
 * returns it as JSON Schema. Adding an optional field never needs a migration.
 */
export const topics = ["padrinos", "traditions", "planning", "budget", "style"] as const;
export type Topic = (typeof topics)[number];

const slug = z
  .string()
  .min(3)
  .max(80)
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "use lowercase letters, numbers and single dashes");

const rich = (max: number) =>
  z
    .string()
    .trim()
    .min(1)
    .max(max)
    .refine((text) => badLinks(text).length === 0, "links must be https:// or start with /")
    .describe("Supports **bold**, *italic* and [links](/path)");

const plain = (min: number, max: number) => z.string().trim().min(min).max(max);

export const articleBlockSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("heading"),
    level: z.union([z.literal(2), z.literal(3)]).default(2),
    text: plain(1, 140),
  }),
  z.object({ type: z.literal("paragraph"), text: rich(2000) }),
  z.object({
    type: z.literal("list"),
    ordered: z.boolean().default(false),
    items: z.array(rich(600)).min(1).max(40),
  }),
  z.object({
    type: z.literal("table"),
    headers: z.array(plain(1, 80)).min(2).max(5),
    rows: z.array(z.array(rich(400))).min(1).max(40),
  }),
  z.object({ type: z.literal("note"), text: rich(800) }),
  /** Text meant to be copied, such as an invitation or a message. */
  z.object({
    type: z.literal("copy"),
    label: plain(1, 120).optional(),
    text: plain(1, 1500),
  }),
  z.object({
    type: z.literal("tool"),
    tool: z.enum(["padrino-list", "budget-calculator", "planning-timeline"]),
  }),
  /** Shows shop products when there are any, and nothing when there aren't. */
  z.object({
    type: z.literal("products"),
    sponsorshipKeys: z.array(z.string().max(60)).max(10).optional(),
    collection: z.string().max(100).optional(),
  }),
  z.object({
    type: z.literal("image"),
    url: z.url({ protocol: /^https$/ }),
    alt: plain(1, 300),
    caption: plain(1, 300).optional(),
  }),
]);

export const articleSchema = z
  .object({
    title: plain(10, 110),
    /** Search snippet. */
    description: plain(50, 170),
    /** The direct answer, shown first. Search and AI tools quote this. */
    answer: plain(40, 600),
    topic: z.enum(topics),
    eventType: z.enum(["quinceanera", "wedding", "both"]),
    blocks: z.array(articleBlockSchema).min(1).max(120),
    faqs: z.array(z.object({ q: plain(5, 200), a: plain(10, 1000) })).max(12).default([]),
    /** Translation keys of other guides. */
    related: z.array(slug).max(6).default([]),
    /** Pages the facts come from. Required for any statistic or price. */
    sources: z
      .array(z.object({ title: plain(1, 200), url: z.url({ protocol: /^https$/ }) }))
      .max(20)
      .default([]),
  })
  .superRefine((article, ctx) => {
    article.blocks.forEach((block, index) => {
      if (block.type !== "table") return;
      if (block.rows.some((row) => row.length !== block.headers.length)) {
        ctx.addIssue({
          code: "custom",
          path: ["blocks", index, "rows"],
          message: "every row needs one cell per header",
        });
      }
    });
  });

export type Article = z.infer<typeof articleSchema>;
export type ArticleInput = z.input<typeof articleSchema>;
export type ArticleBlock = Article["blocks"][number];

export const articleSubmissionSchema = z.object({
  locale: z.enum(["en", "es"]),
  slug,
  /** The same key on the English and Spanish versions links them together. */
  translationKey: slug,
  article: articleSchema,
});
export type ArticleSubmission = z.input<typeof articleSubmissionSchema>;
