import type { Metadata } from "next";

import { card } from "@/components/ui";
import { Link } from "@/i18n/client";
import { plural } from "@/i18n/define";
import { getI18n } from "@/i18n/server";
import { hasPublishedQuizzes, listPublishedQuizzes } from "@/lib/quiz/queries";
import { pageMetadata } from "@/lib/seo/metadata";

/** Publishing revalidates this page directly; the timer is a safety net. */
export const revalidate = 300;

export async function generateMetadata(): Promise<Metadata> {
  const { locale, t } = await getI18n();
  const metadata = pageMetadata({
    locale,
    path: "/quizzes",
    title: t.quiz.listTitle,
    description: t.quiz.listDescription,
  });
  // An empty list isn't worth finding.
  return (await hasPublishedQuizzes(locale))
    ? metadata
    : { ...metadata, robots: { index: false } };
}

export default async function QuizzesPage() {
  const { locale, t } = await getI18n();
  const quizzes = await listPublishedQuizzes(undefined, locale);

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-16 sm:py-20">
      <h1 className="text-4xl sm:text-5xl">{t.quiz.listTitle}</h1>
      <p className="mt-4 max-w-2xl text-lg text-brand-text-light">
        {t.quiz.listIntro}
      </p>

      {quizzes.length === 0 ? (
        <p className={`${card} mt-12 text-brand-text-light`}>{t.quiz.listEmpty}</p>
      ) : (
        <ul className="mt-12 grid gap-4 sm:grid-cols-2">
          {quizzes.map((quiz) => (
            <li key={quiz.slug}>
              <Link
                href={`/quizzes/${quiz.slug}`}
                className={`${card} block h-full transition-colors hover:border-brand-primary`}
              >
                <h2 className="text-2xl">{quiz.title}</h2>
                {quiz.subtitle ? (
                  <p className="mt-2 text-brand-text-light">{quiz.subtitle}</p>
                ) : null}
                <p className="mt-4 text-sm text-brand-text-light">
                  {plural(locale, t.quiz.questions, quiz.questionCount)}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
