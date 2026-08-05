import { eq } from "drizzle-orm";

import { quizVersions, quizzes } from "@/db/schema";
import { parseQuizContent, type QuizContent } from "@/lib/quiz/schema";
import type { Seeder } from "../types";

import { dressStyleContent } from "./dress-style";
import { veilStyleContent } from "./veil-style";

interface SeedQuiz {
  slug: string;
  title: string;
  subtitle: string;
  content: QuizContent;
}

const seedQuizzes: SeedQuiz[] = [
  {
    slug: "dress-style",
    title: "Find Your Dream Wedding Dress Style",
    subtitle:
      "Answer a few questions and we'll match you with the silhouette that's made for you.",
    content: dressStyleContent,
  },
  {
    slug: "veil-style",
    title: "Which Veil Style Is Meant for You?",
    subtitle: "Three questions. One perfect veil. Let's find yours.",
    content: veilStyleContent,
  },
];

/**
 * Seeds quizzes as **drafts**. They stay invisible to the public until someone
 * publishes them — which is also the point at which their outcome links need
 * real Shopify collection URLs.
 *
 * Idempotent: an existing quiz with the same slug is left completely alone, so
 * re-seeding never clobbers edits or resets a published quiz to draft.
 */
export const quizSeeder: Seeder = {
  name: "quizzes",
  async run(db) {
    for (const quiz of seedQuizzes) {
      // Fail loudly here rather than writing content the app can't render.
      const content = parseQuizContent(quiz.content);

      const existing = await db
        .select({ id: quizzes.id })
        .from(quizzes)
        .where(eq(quizzes.slug, quiz.slug))
        .limit(1);

      if (existing.length > 0) continue;

      const [inserted] = await db
        .insert(quizzes)
        .values({
          slug: quiz.slug,
          title: quiz.title,
          subtitle: quiz.subtitle,
          status: "draft",
        })
        .returning({ id: quizzes.id });

      await db.insert(quizVersions).values({
        quizId: inserted.id,
        version: 1,
        content,
      });
    }
  },
};
