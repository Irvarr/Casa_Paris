import { notFound } from "next/navigation";
import { z } from "zod";

import { PreviewBar } from "@/components/admin/preview-bar";
import { getLatestQuiz } from "@/lib/admin/queries";
import { requireAdmin } from "@/lib/admin/require";
import { quizContentSchema } from "@/lib/quiz/schema";

export default async function QuizPreview({
  params,
}: PageProps<"/[lang]/admin/content/quizzes/[id]">) {
  await requireAdmin();
  const { id } = await params;
  const quiz = z.uuid().safeParse(id).success ? await getLatestQuiz(id) : null;
  if (!quiz) notFound();
  const content = quizContentSchema.parse(quiz.content);

  return (
    <>
      <PreviewBar id={quiz.id} kind="quiz" />
      <div lang={quiz.locale} className="max-w-3xl">
        <h1 className="text-4xl">{quiz.title}</h1>
        {quiz.subtitle ? <p className="mt-3 text-lg">{quiz.subtitle}</p> : null}
        <ol className="mt-10 grid gap-8">
          {content.questions.map((question) => (
            <li key={question.id}>
              <h2 className="text-xl">{question.text}</h2>
              <ul className="mt-2 list-disc pl-5">
                {question.options.map((option) => (
                  <li key={option.id}>{option.text}</li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
        <h2 className="mt-14 text-3xl" lang="en">
          Results
        </h2>
        <div className="mt-4 grid gap-6">
          {content.outcomes.map((outcome) => (
            <div key={outcome.key}>
              <h3 className="text-xl">{outcome.title}</h3>
              <p className="mt-1">{outcome.description}</p>
              {outcome.shopCollection ? (
                <p className="mt-1 text-sm text-brand-text-light" lang="en">
                  Shows products from the Shopify collection “{outcome.shopCollection}”
                </p>
              ) : null}
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
