import {
  index,
  jsonb,
  pgTable,
  text,
  timestamp,
  unique,
  uuid,
} from "drizzle-orm/pg-core";

import { localeEnum } from "./enums";

/**
 * Guides. `draft` is the latest version anyone submitted and `live` is what the
 * public sees; publishing copies one onto the other. New content can therefore
 * never change a live page until someone approves it.
 */
export const articles = pgTable(
  "articles",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    locale: localeEnum("locale").notNull(),
    slug: text("slug").notNull(),
    /** Shared by an article and its translations. */
    translationKey: text("translation_key").notNull(),
    /** Validated against `articleSchema` on every read and write. */
    draft: jsonb("draft").notNull(),
    /** Null until published, and again if it's taken down. */
    live: jsonb("live"),
    /** Who submitted the current draft: "starter", "api" or "admin". */
    source: text("source").notNull().default("api"),
    publishedAt: timestamp("published_at", { withTimezone: true }),
    /** Last time the live version changed. */
    liveUpdatedAt: timestamp("live_updated_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    unique("articles_locale_slug_key").on(t.locale, t.slug),
    unique("articles_locale_translation_key").on(t.locale, t.translationKey),
    index("articles_translation_key_idx").on(t.translationKey),
  ],
);
