import { and, eq, max, ne } from "drizzle-orm";
import { z } from "zod";

import { getDb } from "@/db";
import { quizVersions, quizzes } from "@/db/schema";
import type { Db } from "@/db/seed/types";

import { quizContentSchema } from "./schema";

const key = z.string().min(3).max(80).regex(/^[a-z0-9]+(-[a-z0-9]+)*$/);

export const quizSubmissionSchema = z.object({
  slug: key,
  locale: z.enum(["en", "es"]),
  /** The same key on the English and Spanish versions links them together. */
  translationKey: key,
  title: z.string().trim().min(5).max(120),
  subtitle: z.string().trim().max(240).optional(),
  content: quizContentSchema,
});
export type QuizSubmission = z.input<typeof quizSubmissionSchema>;

/**
 * Saves a quiz as a new, unpublished version. A live quiz keeps its version,
 * title and results until someone publishes this one.
 */
export async function submitQuiz(
  input: QuizSubmission,
  injected?: Db,
): Promise<{ id: string; version: number }> {
  const { content, slug, locale, translationKey, title, subtitle } =
    quizSubmissionSchema.parse(input);
  const db = injected ?? getDb();
  const details = { locale, translationKey, title, subtitle: subtitle ?? null };

  await db
    .insert(quizzes)
    .values({ slug, ...details })
    .onConflictDoUpdate({
      target: quizzes.slug,
      set: { ...details, updatedAt: new Date() },
      setWhere: and(eq(quizzes.slug, slug), ne(quizzes.status, "published")),
    });
  const [quiz] = await db
    .select({ id: quizzes.id })
    .from(quizzes)
    .where(eq(quizzes.slug, slug));
  const [latest] = await db
    .select({ version: max(quizVersions.version) })
    .from(quizVersions)
    .where(eq(quizVersions.quizId, quiz.id));
  const version = (latest?.version ?? 0) + 1;
  await db.insert(quizVersions).values({ quizId: quiz.id, version, content });
  return { id: quiz.id, version };
}
