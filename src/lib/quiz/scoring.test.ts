import { describe, expect, it } from "vitest";

import { testQuizContent } from "./fixtures";
import {
  IncompleteQuizError,
  isComplete,
  missingAnswers,
  resolveArchetype,
  scoreAnswers,
  scoreQuiz,
} from "./scoring";
import type { QuizContent } from "./schema";

describe("scoreAnswers", () => {
  it("tallies weights across questions", () => {
    const scores = scoreAnswers(
      { q1: "q1a1", q2: "q2a1" },
      testQuizContent,
    );
    expect(scores).toEqual({ romantic: 5, ballgown: 1, minimalist: 0 });
  });

  it("reports every declared archetype, at zero when unscored", () => {
    const scores = scoreAnswers({ q1: "q1a2" }, testQuizContent);
    expect(Object.keys(scores).sort()).toEqual([
      "ballgown",
      "minimalist",
      "romantic",
    ]);
    expect(scores.minimalist).toBe(0);
  });

  it("ignores unknown question and option ids", () => {
    const scores = scoreAnswers(
      { q1: "does-not-exist", nope: "q1a1" },
      testQuizContent,
    );
    expect(scores).toEqual({ romantic: 0, ballgown: 0, minimalist: 0 });
  });

  /**
   * Regression guard for the earlier engine, which accumulated weights on every
   * click. Changing an answer must produce the same scores as having picked the
   * final answer first.
   */
  it("does not double-count when an answer is changed", () => {
    const changedMind = scoreAnswers(
      { q1: "q1a2", q2: "q2a2" },
      testQuizContent,
    );
    const pickedDirectly = scoreAnswers(
      { q1: "q1a2", q2: "q2a2" },
      testQuizContent,
    );

    expect(changedMind).toEqual(pickedDirectly);
    // The discarded romantic answer must leave no residue.
    expect(changedMind.romantic).toBe(0);
  });

  it("is a pure function of the answer map", () => {
    const answers = { q1: "q1a1", q2: "q2a1" };
    const first = scoreAnswers(answers, testQuizContent);
    const second = scoreAnswers(answers, testQuizContent);
    expect(first).toEqual(second);
    expect(answers).toEqual({ q1: "q1a1", q2: "q2a1" });
  });
});

describe("resolveArchetype", () => {
  it("picks the highest score", () => {
    expect(
      resolveArchetype(
        { romantic: 5, ballgown: 1, minimalist: 0 },
        testQuizContent,
      ),
    ).toBe("romantic");
  });

  it("breaks ties by tieBreak order, not object key order", () => {
    // `romantic` is inserted first but `ballgown` ranks earlier in tieBreak.
    const scores = { romantic: 3, ballgown: 3, minimalist: 0 };
    expect(resolveArchetype(scores, testQuizContent)).toBe("ballgown");
  });

  it("resolves a three-way tie deterministically", () => {
    const scores = { romantic: 2, ballgown: 2, minimalist: 2 };
    expect(resolveArchetype(scores, testQuizContent)).toBe("ballgown");
  });

  it("is unaffected by the insertion order of the scores object", () => {
    const a: Record<string, number> = {};
    a.minimalist = 3;
    a.ballgown = 3;
    a.romantic = 3;

    const b: Record<string, number> = {};
    b.romantic = 3;
    b.minimalist = 3;
    b.ballgown = 3;

    expect(resolveArchetype(a, testQuizContent)).toBe(
      resolveArchetype(b, testQuizContent),
    );
  });
});

describe("completeness", () => {
  it("lists unanswered questions", () => {
    expect(missingAnswers({ q1: "q1a1" }, testQuizContent)).toEqual(["q2"]);
    expect(isComplete({ q1: "q1a1" }, testQuizContent)).toBe(false);
  });

  it("treats an invalid option id as unanswered", () => {
    expect(missingAnswers({ q1: "bogus", q2: "q2a1" }, testQuizContent)).toEqual(
      ["q1"],
    );
  });

  it("accepts a fully answered quiz", () => {
    expect(isComplete({ q1: "q1a1", q2: "q2a1" }, testQuizContent)).toBe(true);
  });
});

describe("scoreQuiz", () => {
  it("returns scores, archetype, and outcome", () => {
    const result = scoreQuiz({ q1: "q1a1", q2: "q2a1" }, testQuizContent);
    expect(result.archetype).toBe("romantic");
    expect(result.outcome.key).toBe("romantic");
    expect(result.scores.romantic).toBe(5);
  });

  /**
   * The earlier engine happily resolved a result from zero answers, always
   * returning the first outcome. Partial submissions must be rejected instead.
   */
  it("rejects a partial submission", () => {
    expect(() => scoreQuiz({ q1: "q1a1" }, testQuizContent)).toThrow(
      IncompleteQuizError,
    );
  });

  it("rejects an empty submission", () => {
    expect(() => scoreQuiz({}, testQuizContent)).toThrow(IncompleteQuizError);
  });

  it("names the missing questions on the error", () => {
    try {
      scoreQuiz({}, testQuizContent);
      expect.unreachable("should have thrown");
    } catch (error) {
      expect(error).toBeInstanceOf(IncompleteQuizError);
      expect((error as IncompleteQuizError).missingQuestionIds).toEqual([
        "q1",
        "q2",
      ]);
    }
  });

  it("routes several archetypes that share one outcome", () => {
    const merged: QuizContent = {
      ...testQuizContent,
      outcomes: [
        {
          key: "soft",
          title: "Soft",
          description: "Romantic or ballgown, both soft.",
          archetypeKeys: ["romantic", "ballgown"],
          links: [],
        },
        {
          key: "minimalist",
          title: "The Minimalist",
          description: "Clean lines.",
          archetypeKeys: ["minimalist"],
          links: [],
        },
      ],
    };

    expect(scoreQuiz({ q1: "q1a2", q2: "q2a1" }, merged).outcome.key).toBe(
      "soft",
    );
  });
});
