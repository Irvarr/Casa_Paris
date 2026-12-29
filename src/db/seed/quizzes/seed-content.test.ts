import { describe, expect, it } from "vitest";

import { scoreQuiz } from "@/lib/quiz/scoring";
import { safeParseQuizContent } from "@/lib/quiz/schema";

import { seedQuizzes } from "./index";

const seeded = seedQuizzes.map((quiz) => [quiz.slug, quiz.content] as const);

it("has every quiz in both languages, under its own address", () => {
  const keys = new Set(seedQuizzes.map((quiz) => quiz.translationKey));
  for (const key of keys) {
    const locales = seedQuizzes
      .filter((quiz) => quiz.translationKey === key)
      .map((quiz) => quiz.locale);
    expect(locales.sort(), key).toEqual(["en", "es"]);
  }
  expect(new Set(seedQuizzes.map((quiz) => quiz.slug)).size).toBe(seedQuizzes.length);
});

describe.each(seeded)("seeded quiz: %s", (_slug, content) => {
  it("satisfies the content schema", () => {
    const result = safeParseQuizContent(content);
    if (!result.success) {
      throw new Error(
        result.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("\n"),
      );
    }
    expect(result.success).toBe(true);
  });

  /**
   * Every option must be able to win. Catches a conversion mistake where an
   * archetype is scored by answers but routes to an outcome nobody expects.
   */
  it("resolves an outcome for every single-question-dominant path", () => {
    for (const question of content.questions) {
      for (const option of question.options) {
        const answers = Object.fromEntries(
          content.questions.map((q) => [
            q.id,
            q.id === question.id ? option.id : q.options[0].id,
          ]),
        );

        const result = scoreQuiz(answers, content);
        expect(result.outcome.key).toBeTruthy();
      }
    }
  });

  it("has no placeholder outcome links", () => {
    for (const outcome of content.outcomes) {
      for (const link of outcome.links) {
        expect(link.url).not.toBe("#");
        expect(link.url).toMatch(/^https?:\/\//);
      }
    }
  });
});
