import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";

import { QuizRunner } from "@/components/quiz/quiz-runner";
import { I18nProvider } from "@/i18n/client";
import { localePath } from "@/i18n/config";
import { getI18n } from "@/i18n/server";
import {
  getPublishedQuiz,
  listPublishedQuizzes,
  listQuizTranslations,
} from "@/lib/quiz/queries";
import { pageMetadata } from "@/lib/seo/metadata";

export const revalidate = 300;

/**
 * Pre-render every published quiz. Drafts are excluded, so an unpublished quiz
 * has no route at all rather than a reachable-but-empty page.
 */
export async function generateStaticParams({
  params,
}: {
  params: { lang: string };
}) {
  const quizzes = await listPublishedQuizzes(
    undefined,
    params.lang === "es" ? "es" : "en",
  );
  return quizzes.map((quiz) => ({ slug: quiz.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/quizzes/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const quiz = await getPublishedQuiz(slug);
  if (!quiz) return {};

  const translations = await listQuizTranslations(quiz.translationKey);
  return pageMetadata({
    locale: quiz.locale,
    path: `/quizzes/${quiz.slug}`,
    title: quiz.title,
    description: quiz.subtitle ?? undefined,
    image: quiz.coverImageUrl ?? undefined,
    alternates: Object.fromEntries(
      translations.map((other) => [other.locale, `/quizzes/${other.slug}`]),
    ),
  });
}

export default async function QuizPage({
  params,
}: PageProps<"/[lang]/quizzes/[slug]">) {
  const { locale, t } = await getI18n();
  const { slug } = await params;
  const quiz = await getPublishedQuiz(slug);
  if (!quiz) notFound();

  // One address per quiz: a Spanish quiz under an English URL moves to /es.
  if (quiz.locale !== locale) {
    permanentRedirect(localePath(quiz.locale, `/quizzes/${quiz.slug}`));
  }

  return (
    <main className="flex-1">
      <I18nProvider locale={locale} messages={{ quiz: t.quiz }}>
        <QuizRunner
          slug={quiz.slug}
          title={quiz.title}
          subtitle={quiz.subtitle}
          coverImageUrl={quiz.coverImageUrl}
          content={quiz.content}
        />
      </I18nProvider>
    </main>
  );
}
