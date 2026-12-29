"use client";

import { useRouter } from "next/navigation";
import { useCallback, useState } from "react";

import { useLocale, useMessages } from "@/i18n/client";
import { localePath } from "@/i18n/config";
import { AnalyticsEvent } from "@/lib/analytics/events";
import { capture, distinctId } from "@/lib/analytics/posthog-client";
import type { QuizContent } from "@/lib/quiz/schema";
import { QuestionCard } from "./question-card";
import { StartScreen } from "./start-screen";

interface QuizRunnerProps {
  slug: string;
  title: string;
  subtitle: string | null;
  coverImageUrl: string | null;
  content: QuizContent;
}

type Phase = "start" | "question";

export function QuizRunner({
  slug,
  title,
  subtitle,
  coverImageUrl,
  content,
}: QuizRunnerProps) {
  const router = useRouter();
  const t = useMessages("quiz");
  const locale = useLocale();
  const [phase, setPhase] = useState<Phase>("start");
  const [index, setIndex] = useState(0);
  /**
   * The single source of truth. Scores are never held in state — the server
   * derives them from this map, so changing an answer can't leave residue.
   */
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const questions = content.questions;
  const question = questions[index];
  const isLast = index === questions.length - 1;

  const start = useCallback(() => {
    capture(AnalyticsEvent.QuizStarted, {
      quiz_slug: slug,
      question_count: questions.length,
    });
    setPhase("question");
  }, [slug, questions.length]);

  const select = useCallback(
    (optionId: string) => {
      setAnswers((prev) => ({ ...prev, [question.id]: optionId }));
      capture(AnalyticsEvent.QuizQuestionAnswered, {
        quiz_slug: slug,
        question_id: question.id,
        option_id: optionId,
        question_index: index,
        question_count: questions.length,
      });
    },
    [question, slug, index, questions.length],
  );

  const submit = useCallback(
    async (finalAnswers: Record<string, string>) => {
      setSubmitting(true);
      setError(null);

      try {
        const response = await fetch("/api/quiz-responses", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            quizSlug: slug,
            answers: finalAnswers,
            distinctId: distinctId(),
          }),
        });

        if (!response.ok) throw new Error(`request failed: ${response.status}`);

        const { token } = (await response.json()) as { token: string };
        router.push(localePath(locale, `/r/${token}`));
      } catch {
        setError(t.saveError);
        setSubmitting(false);
      }
    },
    [router, slug, locale, t.saveError],
  );

  const next = useCallback(() => {
    if (!isLast) {
      setIndex((i) => i + 1);
      return;
    }
    void submit(answers);
  }, [isLast, submit, answers]);

  const back = useCallback(() => setIndex((i) => Math.max(0, i - 1)), []);

  if (phase === "start") {
    return (
      <StartScreen
        title={title}
        subtitle={subtitle}
        coverImageUrl={coverImageUrl}
        questionCount={questions.length}
        onStart={start}
      />
    );
  }

  return (
    <>
      <QuestionCard
        question={question}
        index={index}
        total={questions.length}
        selectedOptionId={answers[question.id]}
        onSelect={select}
        onNext={next}
        onBack={back}
        isLast={isLast}
        submitting={submitting}
      />
      {error ? (
        <p
          role="alert"
          className="mx-auto max-w-2xl px-6 pb-8 text-center text-brand-danger"
        >
          {error}
        </p>
      ) : null}
    </>
  );
}
