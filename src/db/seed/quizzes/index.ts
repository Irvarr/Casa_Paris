import { and, eq, isNull } from "drizzle-orm";

import { quizVersions, quizzes } from "@/db/schema";
import { parseQuizContent, type QuizContent } from "@/lib/quiz/schema";
import type { Seeder } from "../types";

import { dressStyleContent } from "./dress-style";
import { quinceStyleContent, quinceStyleSpanish } from "./quince-style";
import { veilStyleContent } from "./veil-style";
import { dressStyleSpanish, veilStyleSpanish } from "./wedding-spanish";

interface SeedQuiz {
  slug: string;
  locale: "en" | "es";
  translationKey: string;
  title: string;
  subtitle: string;
  content: QuizContent;
}

export const seedQuizzes: SeedQuiz[] = [
  {
    slug: "dress-style",
    locale: "en",
    translationKey: "dress-style",
    title: "Find Your Dream Wedding Dress Style",
    subtitle:
      "Answer a few questions and we'll match you with the silhouette that's made for you.",
    content: dressStyleContent,
  },
  {
    slug: "veil-style",
    locale: "en",
    translationKey: "veil-style",
    title: "Which Veil Style Is Meant for You?",
    subtitle: "Three questions. One perfect veil. Let's find yours.",
    content: veilStyleContent,
  },
  {
    slug: "estilo-de-vestido-de-novia",
    locale: "es",
    translationKey: "dress-style",
    title: "¿Cuál es tu estilo de vestido de novia?",
    subtitle: "Contesta unas preguntas y te decimos qué silueta va contigo.",
    content: dressStyleSpanish,
  },
  {
    slug: "estilo-de-velo",
    locale: "es",
    translationKey: "veil-style",
    title: "¿Qué velo va contigo?",
    subtitle: "Tres preguntas para encontrar el tuyo.",
    content: veilStyleSpanish,
  },
  {
    slug: "quinceanera-style",
    locale: "en",
    translationKey: "quinceanera-style",
    title: "What's Your Quinceañera Style?",
    subtitle: "Royal, garden, charra or modern? Six questions to find your theme.",
    content: quinceStyleContent,
  },
  {
    slug: "estilo-de-quinceanera",
    locale: "es",
    translationKey: "quinceanera-style",
    title: "¿Cuál es tu estilo de quinceañera?",
    subtitle: "¿Real, de jardín, charra o moderna? Seis preguntas para encontrar tu tema.",
    content: quinceStyleSpanish,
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

      if (existing.length > 0) {
        // Links quizzes seeded before translations existed; edits are kept.
        await db
          .update(quizzes)
          .set({ translationKey: quiz.translationKey })
          .where(and(eq(quizzes.id, existing[0].id), isNull(quizzes.translationKey)));
        continue;
      }

      const [inserted] = await db
        .insert(quizzes)
        .values({
          slug: quiz.slug,
          locale: quiz.locale,
          translationKey: quiz.translationKey,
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
