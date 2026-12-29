import "server-only";
import { and, eq } from "drizzle-orm";

import { getDb, isDatabaseConfigured } from "@/db";
import type { Db } from "@/db/seed/types";
import type { Locale } from "@/i18n/config";
import { quizResponses, quizVersions, quizzes } from "@/db/schema";
import { parseQuizContent, type QuizContent, type QuizOutcome } from "./schema";

export interface PublishedQuiz {
  id: string;
  slug: string;
  title: string;
  subtitle: string | null;
  coverImageUrl: string | null;
  locale: Locale;
  translationKey: string | null;
  version: number;
  versionId: string;
  content: QuizContent;
}

export interface QuizSummary {
  slug: string;
  title: string;
  subtitle: string | null;
  coverImageUrl: string | null;
  questionCount: number;
  translationKey: string | null;
}

/** Published quizzes only — drafts are never reachable from a public route. */
export async function listPublishedQuizzes(
  injected?: Db,
  locale?: Locale,
): Promise<QuizSummary[]> {
  if (!injected && !isDatabaseConfigured()) return [];
  const db = injected ?? getDb();

  const rows = await db
    .select({
      slug: quizzes.slug,
      title: quizzes.title,
      subtitle: quizzes.subtitle,
      coverImageUrl: quizzes.coverImageUrl,
      translationKey: quizzes.translationKey,
      content: quizVersions.content,
    })
    .from(quizzes)
    .innerJoin(
      quizVersions,
      and(
        eq(quizVersions.quizId, quizzes.id),
        eq(quizVersions.version, quizzes.publishedVersion),
      ),
    )
    .where(
      and(
        eq(quizzes.status, "published"),
        locale ? eq(quizzes.locale, locale) : undefined,
      ),
    );

  return rows.map((row) => ({
    slug: row.slug,
    title: row.title,
    subtitle: row.subtitle,
    coverImageUrl: row.coverImageUrl,
    questionCount: parseQuizContent(row.content).questions.length,
    translationKey: row.translationKey,
  }));
}

export async function hasPublishedQuizzes(
  locale: Locale,
  injected?: Db,
): Promise<boolean> {
  if (!injected && !isDatabaseConfigured()) return false;
  const rows = await (injected ?? getDb())
    .select({ id: quizzes.id })
    .from(quizzes)
    .where(and(eq(quizzes.status, "published"), eq(quizzes.locale, locale)))
    .limit(1);
  return rows.length > 0;
}

export async function getPublishedQuiz(
  slug: string,
  injected?: Db,
): Promise<PublishedQuiz | null> {
  if (!injected && !isDatabaseConfigured()) return null;
  const db = injected ?? getDb();

  const rows = await db
    .select({
      id: quizzes.id,
      slug: quizzes.slug,
      title: quizzes.title,
      subtitle: quizzes.subtitle,
      coverImageUrl: quizzes.coverImageUrl,
      locale: quizzes.locale,
      translationKey: quizzes.translationKey,
      version: quizVersions.version,
      versionId: quizVersions.id,
      content: quizVersions.content,
    })
    .from(quizzes)
    .innerJoin(
      quizVersions,
      and(
        eq(quizVersions.quizId, quizzes.id),
        eq(quizVersions.version, quizzes.publishedVersion),
      ),
    )
    .where(and(eq(quizzes.slug, slug), eq(quizzes.status, "published")))
    .limit(1);

  const row = rows[0];
  if (!row) return null;

  return { ...row, content: parseQuizContent(row.content) };
}

/** Every published language version of a quiz, itself included. */
export async function listQuizTranslations(
  translationKey: string | null,
  injected?: Db,
): Promise<{ locale: Locale; slug: string }[]> {
  if (!translationKey) return [];
  const db = injected ?? getDb();

  return db
    .select({ locale: quizzes.locale, slug: quizzes.slug })
    .from(quizzes)
    .where(
      and(
        eq(quizzes.translationKey, translationKey),
        eq(quizzes.status, "published"),
      ),
    );
}

export interface StoredResult {
  token: string;
  quizSlug: string;
  quizTitle: string;
  outcome: QuizOutcome;
  scores: Record<string, number>;
  completedAt: Date | null;
  hasEmail: boolean;
}

/**
 * Reads a shared result.
 *
 * Deliberately reads `resultSnapshot` rather than re-scoring against current
 * content: a result URL must keep rendering what its taker saw, even if the
 * quiz has since been rewritten or unpublished.
 */
export async function getResultByToken(
  token: string,
  injected?: Db,
): Promise<StoredResult | null> {
  if (!injected && !isDatabaseConfigured()) return null;
  const db = injected ?? getDb();

  const rows = await db
    .select({
      token: quizResponses.publicToken,
      quizSlug: quizzes.slug,
      quizTitle: quizzes.title,
      outcome: quizResponses.resultSnapshot,
      scores: quizResponses.scores,
      completedAt: quizResponses.completedAt,
      email: quizResponses.email,
    })
    .from(quizResponses)
    .innerJoin(quizzes, eq(quizzes.id, quizResponses.quizId))
    .where(eq(quizResponses.publicToken, token))
    .limit(1);

  const row = rows[0];
  if (!row || !row.outcome || !row.completedAt) return null;

  return {
    token: row.token,
    quizSlug: row.quizSlug,
    quizTitle: row.quizTitle,
    outcome: row.outcome,
    scores: row.scores,
    completedAt: row.completedAt,
    hasEmail: Boolean(row.email),
  };
}
