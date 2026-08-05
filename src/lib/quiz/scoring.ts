import type { QuizAnswers, QuizContent, QuizOutcome } from "./schema";

/**
 * Quiz scoring.
 *
 * The single most important property here: scoring is a *pure function of the
 * answer map*. The earlier `brand-quiz-template` engine accumulated weights
 * incrementally as you clicked, so changing your mind on a question left the
 * discarded option's weights in the tally forever. Recomputing from scratch
 * makes that class of bug impossible.
 */

export class IncompleteQuizError extends Error {
  constructor(public readonly missingQuestionIds: string[]) {
    super(`quiz is incomplete: missing answers for ${missingQuestionIds.join(", ")}`);
    this.name = "IncompleteQuizError";
  }
}

/** Question ids that have no valid answer in `answers`. */
export function missingAnswers(
  answers: QuizAnswers,
  content: QuizContent,
): string[] {
  return content.questions
    .filter((question) => {
      const optionId = answers[question.id];
      return !optionId || !question.options.some((o) => o.id === optionId);
    })
    .map((question) => question.id);
}

export function isComplete(
  answers: QuizAnswers,
  content: QuizContent,
): boolean {
  return missingAnswers(answers, content).length === 0;
}

/**
 * Tally weights for the selected options. Every declared archetype appears in
 * the result, at zero if nothing scored it, so downstream code never has to
 * distinguish "absent" from "zero".
 *
 * Unrecognized question or option ids are ignored rather than throwing —
 * completeness is enforced separately by `scoreQuiz`.
 */
export function scoreAnswers(
  answers: QuizAnswers,
  content: QuizContent,
): Record<string, number> {
  const scores: Record<string, number> = {};
  for (const archetype of content.archetypes) {
    scores[archetype.key] = 0;
  }

  for (const question of content.questions) {
    const optionId = answers[question.id];
    if (!optionId) continue;

    const option = question.options.find((o) => o.id === optionId);
    if (!option) continue;

    for (const [key, weight] of Object.entries(option.weights)) {
      if (key in scores) scores[key] += weight;
    }
  }

  return scores;
}

/**
 * The winning archetype. Ties are broken by `content.tieBreak` order, which the
 * content schema guarantees covers every archetype — so this is deterministic
 * and never depends on object key ordering.
 */
export function resolveArchetype(
  scores: Record<string, number>,
  content: QuizContent,
): string {
  let best: string | null = null;
  let bestScore = -Infinity;

  for (const archetype of content.archetypes) {
    const score = scores[archetype.key] ?? 0;
    if (score > bestScore) {
      best = archetype.key;
      bestScore = score;
      continue;
    }
    if (score === bestScore && best !== null) {
      // Lower index in tieBreak wins.
      if (
        content.tieBreak.indexOf(archetype.key) < content.tieBreak.indexOf(best)
      ) {
        best = archetype.key;
      }
    }
  }

  // `archetypes` has a min length of 2, so `best` is always set.
  return best as string;
}

export function resolveOutcome(
  scores: Record<string, number>,
  content: QuizContent,
): QuizOutcome {
  const archetype = resolveArchetype(scores, content);
  const outcome = content.outcomes.find((o) =>
    o.archetypeKeys.includes(archetype),
  );

  if (!outcome) {
    // Unreachable for schema-valid content: every archetype is claimed by
    // exactly one outcome. Loud rather than silently showing the wrong result.
    throw new Error(`no outcome claims archetype "${archetype}"`);
  }

  return outcome;
}

export interface ScoredQuiz {
  scores: Record<string, number>;
  archetype: string;
  outcome: QuizOutcome;
}

/**
 * Score a completed quiz. Throws `IncompleteQuizError` on partial submissions
 * rather than quietly scoring them — the old engine would happily resolve a
 * result from zero answers.
 */
export function scoreQuiz(
  answers: QuizAnswers,
  content: QuizContent,
): ScoredQuiz {
  const missing = missingAnswers(answers, content);
  if (missing.length > 0) throw new IncompleteQuizError(missing);

  const scores = scoreAnswers(answers, content);
  const archetype = resolveArchetype(scores, content);
  const outcome = resolveOutcome(scores, content);

  return { scores, archetype, outcome };
}
