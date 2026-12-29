import { and, desc, eq, inArray, isNotNull, sql } from "drizzle-orm";

import { getDb, isDatabaseConfigured } from "@/db";
import { articles } from "@/db/schema";
import type { Db } from "@/db/seed/types";
import type { Locale } from "@/i18n/config";

import {
  articleSchema,
  articleSubmissionSchema,
  type Article,
  type ArticleSubmission,
} from "./schema";

export interface ArticleSummary {
  slug: string;
  locale: Locale;
  translationKey: string;
  title: string;
  description: string;
  topic: Article["topic"];
  eventType: Article["eventType"];
  updatedAt: Date;
}

export interface LiveArticle extends ArticleSummary {
  article: Article;
  publishedAt: Date;
  /** Published versions in every language, this one included. */
  translations: { locale: Locale; slug: string }[];
}

type Row = typeof articles.$inferSelect;

/** Null for content that no longer matches the contract, rather than a crash. */
function readLive(row: Row): LiveArticle | null {
  const parsed = articleSchema.safeParse(row.live);
  if (!parsed.success || !row.publishedAt) {
    if (row.live) console.error(`Article ${row.locale}/${row.slug} is not valid`);
    return null;
  }
  const { title, description, topic, eventType } = parsed.data;
  return {
    slug: row.slug,
    locale: row.locale,
    translationKey: row.translationKey,
    title,
    description,
    topic,
    eventType,
    updatedAt: row.liveUpdatedAt ?? row.publishedAt,
    publishedAt: row.publishedAt,
    article: parsed.data,
    translations: [],
  };
}

export async function listArticles(
  locale?: Locale,
  injected?: Db,
): Promise<LiveArticle[]> {
  if (!injected && !isDatabaseConfigured()) return [];
  const rows = await (injected ?? getDb())
    .select()
    .from(articles)
    .where(
      and(isNotNull(articles.live), locale ? eq(articles.locale, locale) : undefined),
    )
    .orderBy(desc(articles.publishedAt));
  return rows.map(readLive).filter((row) => row !== null);
}

export async function getArticle(
  slug: string,
  injected?: Db,
): Promise<LiveArticle[]> {
  if (!injected && !isDatabaseConfigured()) return [];
  const db = injected ?? getDb();
  const rows = await db
    .select()
    .from(articles)
    .where(and(eq(articles.slug, slug), isNotNull(articles.live)));
  const found = rows.map(readLive).filter((row) => row !== null);
  if (found.length === 0) return [];

  const siblings = await db
    .select({
      locale: articles.locale,
      slug: articles.slug,
      translationKey: articles.translationKey,
    })
    .from(articles)
    .where(
      and(
        isNotNull(articles.live),
        inArray(
          articles.translationKey,
          found.map((row) => row.translationKey),
        ),
      ),
    );
  return found.map((row) => ({
    ...row,
    translations: siblings
      .filter((sibling) => sibling.translationKey === row.translationKey)
      .map(({ locale, slug: other }) => ({ locale, slug: other })),
  }));
}

export async function hasArticles(locale: Locale, injected?: Db): Promise<boolean> {
  if (!injected && !isDatabaseConfigured()) return false;
  const rows = await (injected ?? getDb())
    .select({ id: articles.id })
    .from(articles)
    .where(and(eq(articles.locale, locale), isNotNull(articles.live)))
    .limit(1);
  return rows.length > 0;
}

/**
 * Saves a draft, new or replacing the last one. Live pages are untouched. Throws
 * when the translation key already belongs to a different address, since that
 * would split one guide across two pages.
 */
export async function submitArticle(
  input: ArticleSubmission,
  source: "starter" | "api" | "admin",
  injected?: Db,
): Promise<{ id: string; created: boolean }> {
  const { locale, slug, translationKey, article } = articleSubmissionSchema.parse(input);
  const db = injected ?? getDb();
  const now = new Date();
  const [row] = await db
    .insert(articles)
    .values({ locale, slug, translationKey, draft: article, source, updatedAt: now })
    .onConflictDoUpdate({
      target: [articles.locale, articles.slug],
      set: { draft: article, source, translationKey, updatedAt: now },
    })
    // Postgres leaves xmax at 0 only on a row this statement inserted.
    .returning({ id: articles.id, created: sql<boolean>`(xmax = 0)` });
  return row;
}

/** Copies the draft over the live version. Returns the page to refresh. */
export async function publishArticle(
  id: string,
  injected?: Db,
): Promise<{ locale: Locale; slug: string } | null> {
  const db = injected ?? getDb();
  const [row] = await db.select().from(articles).where(eq(articles.id, id));
  if (!row) return null;
  const article = articleSchema.parse(row.draft);
  const now = new Date();
  await db
    .update(articles)
    .set({
      live: article,
      publishedAt: row.publishedAt ?? now,
      liveUpdatedAt: now,
    })
    .where(eq(articles.id, id));
  return { locale: row.locale, slug: row.slug };
}

export async function unpublishArticle(
  id: string,
  injected?: Db,
): Promise<{ locale: Locale; slug: string } | null> {
  const [row] = await (injected ?? getDb())
    .update(articles)
    .set({ live: null })
    .where(eq(articles.id, id))
    .returning({ locale: articles.locale, slug: articles.slug });
  return row ?? null;
}
