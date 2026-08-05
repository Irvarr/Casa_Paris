"use client";

import type { QuizQuestion } from "@/lib/quiz/schema";
import { AnswerButton } from "./answer-button";
import { ProgressBar } from "./progress-bar";

interface QuestionCardProps {
  question: QuizQuestion;
  index: number;
  total: number;
  selectedOptionId: string | undefined;
  onSelect: (optionId: string) => void;
  onNext: () => void;
  onBack: () => void;
  isLast: boolean;
  submitting: boolean;
}

export function QuestionCard({
  question,
  index,
  total,
  selectedOptionId,
  onSelect,
  onNext,
  onBack,
  isLast,
  submitting,
}: QuestionCardProps) {
  return (
    <div className="mx-auto flex min-h-dvh max-w-2xl flex-col px-6 pt-10">
      <ProgressBar current={index + 1} total={total} />

      <div className="mt-10 flex-1">
        <h1 className="text-2xl leading-snug sm:text-3xl">{question.text}</h1>
        {question.subtext ? (
          <p className="mt-3 text-brand-text-light">{question.subtext}</p>
        ) : null}

        <div className="mt-8 flex flex-col gap-3">
          {question.options.map((option) => (
            <AnswerButton
              key={option.id}
              text={option.text}
              selected={selectedOptionId === option.id}
              onSelect={() => onSelect(option.id)}
            />
          ))}
        </div>
      </div>

      <div className="safe-bottom sticky bottom-0 mt-8 flex items-center justify-between gap-3 bg-brand-bg pt-4">
        <button
          type="button"
          onClick={onBack}
          disabled={index === 0 || submitting}
          className="rounded-brand px-4 py-3 text-brand-text-light transition-colors hover:text-brand-accent disabled:invisible"
        >
          Back
        </button>

        <button
          type="button"
          onClick={onNext}
          disabled={!selectedOptionId || submitting}
          className="rounded-brand bg-brand-primary px-6 py-3 text-white transition-colors hover:bg-brand-accent disabled:cursor-not-allowed disabled:opacity-40"
        >
          {submitting ? "Scoring…" : isLast ? "See my results" : "Next"}
        </button>
      </div>
    </div>
  );
}
