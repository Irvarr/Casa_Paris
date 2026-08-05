import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { QuizRunner } from "@/components/quiz/quiz-runner";
import { getPublishedQuiz, listPublishedQuizzes } from "@/lib/quiz/queries";

export const revalidate = 60;

/**
 * Pre-render every published quiz. Drafts are excluded, so an unpublished quiz
 * has no route at all rather than a reachable-but-empty page.
 */
export async function generateStaticParams() {
  const quizzes = await listPublishedQuizzes();
  return quizzes.map((quiz) => ({ slug: quiz.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/quizzes/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const quiz = await getPublishedQuiz(slug);
  if (!quiz) return {};

  return {
    title: quiz.title,
    description: quiz.subtitle ?? undefined,
    openGraph: {
      title: quiz.title,
      description: quiz.subtitle ?? undefined,
      images: quiz.coverImageUrl ? [quiz.coverImageUrl] : undefined,
    },
  };
}

export default async function QuizPage({ params }: PageProps<"/quizzes/[slug]">) {
  const { slug } = await params;
  const quiz = await getPublishedQuiz(slug);
  if (!quiz) notFound();

  return (
    <main className="flex-1">
      <QuizRunner
        slug={quiz.slug}
        title={quiz.title}
        subtitle={quiz.subtitle}
        coverImageUrl={quiz.coverImageUrl}
        content={quiz.content}
      />
    </main>
  );
}
