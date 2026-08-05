import type { Metadata } from "next";
import Link from "next/link";

import { listPublishedQuizzes } from "@/lib/quiz/queries";

/**
 * Static for SEO, revalidated often enough that the publish/unpublish gate
 * takes effect promptly. Until an admin publish UI exists to call
 * `revalidatePath`, this window is the only thing bounding how long an
 * unpublished quiz stays reachable — keep it short.
 */
export const revalidate = 60;

export const metadata: Metadata = {
  title: "Style quizzes",
  description:
    "Short quizzes to help you find your wedding or quinceañera style — gown silhouette, veil, and the overall vibe of your celebration.",
};

export default async function QuizzesPage() {
  const quizzes = await listPublishedQuizzes();

  return (
    <main className="mx-auto max-w-4xl flex-1 px-6 py-20">
      <h1 className="text-4xl">Style quizzes</h1>
      <p className="mt-4 max-w-2xl text-lg text-brand-text-light">
        A couple of minutes each. No right answers — just a starting point for
        the look you&rsquo;re after.
      </p>

      {quizzes.length === 0 ? (
        <p className="mt-12 rounded-brand border border-brand-border bg-brand-surface p-8 text-brand-text-light">
          No quizzes are published yet. Check back soon.
        </p>
      ) : (
        <ul className="mt-12 grid gap-4 sm:grid-cols-2">
          {quizzes.map((quiz) => (
            <li key={quiz.slug}>
              <Link
                href={`/quizzes/${quiz.slug}`}
                className="block h-full rounded-brand border border-brand-border bg-brand-surface p-6 transition-colors hover:border-brand-primary"
              >
                <h2 className="text-xl">{quiz.title}</h2>
                {quiz.subtitle ? (
                  <p className="mt-2 text-brand-text-light">{quiz.subtitle}</p>
                ) : null}
                <p className="mt-4 text-sm text-brand-text-light">
                  {quiz.questionCount}{" "}
                  {quiz.questionCount === 1 ? "question" : "questions"}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
