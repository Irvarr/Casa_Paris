import type { QuizContent } from "@/lib/quiz/schema";

export interface QuizTranslation {
  archetypes: Record<string, string>;
  /** Question text first, then each option in order. */
  questions: Record<string, [string, ...string[]]>;
  outcomes: Record<string, { title: string; description: string }>;
}

/**
 * The same quiz in another language. Ids, weights and tie-breaks come from the
 * original, so both languages always score alike.
 */
export function translateQuiz(base: QuizContent, words: QuizTranslation): QuizContent {
  const need = <T>(value: T | undefined, what: string): T => {
    if (value === undefined) throw new Error(`Missing translation: ${what}`);
    return value;
  };
  return {
    ...base,
    archetypes: base.archetypes.map((archetype) => ({
      ...archetype,
      label: need(words.archetypes[archetype.key], archetype.key),
    })),
    questions: base.questions.map((question) => {
      const [text, ...options] = need(words.questions[question.id], question.id);
      return {
        ...question,
        text,
        options: question.options.map((option, index) => ({
          ...option,
          text: need(options[index], option.id),
        })),
      };
    }),
    outcomes: base.outcomes.map((outcome) => ({
      ...outcome,
      ...need(words.outcomes[outcome.key], outcome.key),
    })),
  };
}
