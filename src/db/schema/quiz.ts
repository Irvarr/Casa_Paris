import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  unique,
  uuid,
} from "drizzle-orm/pg-core";

import type { QuizContent, QuizOutcome } from "@/lib/quiz/schema";
import { users } from "./auth";
import { localeEnum, quizStatusEnum } from "./enums";

/**
 * Quiz metadata. Content lives in `quizVersions.content` as JSONB so the
 * separate quiz-generator tool can author quizzes without a migration.
 *
 * `publishedVersion` holds a version *number* rather than a FK, which avoids a
 * circular foreign key between the two tables while staying well-defined:
 * (quizId, version) is unique on quizVersions.
 */
export const quizzes = pgTable(
  "quizzes",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    slug: text("slug").notNull().unique(),
    title: text("title").notNull(),
    subtitle: text("subtitle"),
    coverImageUrl: text("cover_image_url"),
    locale: localeEnum("locale").notNull().default("en"),
    /** Shared by a quiz and its translations, so each can link to the other. */
    translationKey: text("translation_key"),
    status: quizStatusEnum("status").notNull().default("draft"),
    publishedVersion: integer("published_version"),
    publishedAt: timestamp("published_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index("quizzes_status_idx").on(t.status),
    // A published quiz must name the version it publishes.
    check(
      "quizzes_published_requires_version",
      sql`${t.status} <> 'published' OR ${t.publishedVersion} IS NOT NULL`,
    ),
  ],
);

/**
 * Immutable snapshots of quiz content. Editing a live quiz creates a new
 * version rather than mutating the old one, so already-shared result URLs keep
 * rendering exactly what their taker saw.
 */
export const quizVersions = pgTable(
  "quiz_versions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    quizId: uuid("quiz_id")
      .notNull()
      .references(() => quizzes.id, { onDelete: "cascade" }),
    version: integer("version").notNull(),
    /** Validated against `quizContentSchema` on every read and write. */
    content: jsonb("content").$type<QuizContent>().notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [unique("quiz_versions_quiz_id_version_key").on(t.quizId, t.version)],
);

export const quizResponses = pgTable(
  "quiz_responses",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    /** Short unguessable id used in the shareable `/r/[token]` URL. */
    publicToken: text("public_token").notNull().unique(),
    quizId: uuid("quiz_id")
      .notNull()
      .references(() => quizzes.id, { onDelete: "restrict" }),
    /** Pins the response to the exact content it was scored against. */
    quizVersionId: uuid("quiz_version_id")
      .notNull()
      .references(() => quizVersions.id, { onDelete: "restrict" }),
    /** questionId -> optionId */
    answers: jsonb("answers")
      .$type<Record<string, string>>()
      .notNull()
      .default(sql`'{}'::jsonb`),
    /** archetypeKey -> tallied weight */
    scores: jsonb("scores")
      .$type<Record<string, number>>()
      .notNull()
      .default(sql`'{}'::jsonb`),
    outcomeKey: text("outcome_key"),
    /**
     * Denormalized copy of the outcome shown. Guarantees a shared result
     * renders even if the quiz is later rewritten or unpublished.
     */
    resultSnapshot: jsonb("result_snapshot").$type<QuizOutcome>(),
    startedAt: timestamp("started_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    completedAt: timestamp("completed_at", { withTimezone: true }),
    /**
     * Email captured on the result screen. Duplicated from `subscribers` on
     * purpose: this attributes a signup to the exact result that produced it,
     * and lets the result page tell whether it has already been claimed.
     */
    email: text("email"),
    emailCapturedAt: timestamp("email_captured_at", { withTimezone: true }),
    posthogDistinctId: text("posthog_distinct_id"),
    /** Nullable: quizzes are taken logged-out. Seam for attributing later. */
    userId: uuid("user_id").references(() => users.id, { onDelete: "set null" }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index("quiz_responses_quiz_id_idx").on(t.quizId),
    index("quiz_responses_completed_at_idx").on(t.completedAt),
  ],
);

/**
 * The marketing email list. Independent of quizzes so newsletter signups and a
 * future registry can write to the same list.
 */
export const subscribers = pgTable(
  "subscribers",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    email: text("email").notNull().unique(),
    /** e.g. "quiz", "newsletter" */
    source: text("source").notNull().default("quiz"),
    consent: boolean("consent").notNull().default(false),
    tags: jsonb("tags")
      .$type<string[]>()
      .notNull()
      .default(sql`'[]'::jsonb`),
    /** Which ESP this was synced to, e.g. "klaviyo". Null until synced. */
    provider: text("provider"),
    providerContactId: text("provider_contact_id"),
    syncedAt: timestamp("synced_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [index("subscribers_synced_at_idx").on(t.syncedAt)],
);
