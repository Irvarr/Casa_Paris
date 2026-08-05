import { describe, expect, it } from "vitest";

import { testQuizContent } from "./fixtures";
import { safeParseQuizContent } from "./schema";

function withOverrides(overrides: Record<string, unknown>) {
  return { ...structuredClone(testQuizContent), ...overrides };
}

/** All error messages produced by a failed parse, flattened. */
function messages(value: unknown): string[] {
  const result = safeParseQuizContent(value);
  return result.success ? [] : result.error.issues.map((i) => i.message);
}

describe("quizContentSchema", () => {
  it("accepts the fixture", () => {
    expect(safeParseQuizContent(testQuizContent).success).toBe(true);
  });

  /**
   * The core fix over the earlier format, where an archetype existed only by
   * appearing in some answer's weights — so a typo silently created a phantom
   * archetype that no result claimed.
   */
  it("rejects a weight pointing at an undeclared archetype", () => {
    const content = structuredClone(testQuizContent);
    content.questions[0].options[0].weights = { romantik: 3 };

    expect(messages(content).join(" ")).toContain('unknown archetype "romantik"');
  });

  it("rejects an archetype that no outcome claims", () => {
    const content = structuredClone(testQuizContent);
    content.outcomes = content.outcomes.filter((o) => o.key !== "minimalist");

    expect(messages(content).join(" ")).toContain(
      'archetype "minimalist" is not claimed by any outcome',
    );
  });

  it("rejects an archetype claimed by two outcomes", () => {
    const content = structuredClone(testQuizContent);
    content.outcomes[1].archetypeKeys = ["ballgown", "romantic"];

    expect(messages(content).join(" ")).toContain(
      'archetype "romantic" is claimed by multiple outcomes',
    );
  });

  it("rejects a tieBreak that omits an archetype", () => {
    const content = structuredClone(testQuizContent);
    content.tieBreak = ["romantic", "ballgown"];

    expect(messages(content).join(" ")).toContain(
      'archetype "minimalist" is missing',
    );
  });

  it("rejects a tieBreak naming an unknown archetype", () => {
    const content = structuredClone(testQuizContent);
    content.tieBreak = [...content.tieBreak, "nonexistent"];

    expect(messages(content).join(" ")).toContain(
      'unknown archetype "nonexistent"',
    );
  });

  it("rejects duplicate question ids", () => {
    const content = structuredClone(testQuizContent);
    content.questions[1].id = "q1";

    expect(messages(content).join(" ")).toContain("duplicate question ids: q1");
  });

  it("rejects duplicate option ids within a question", () => {
    const content = structuredClone(testQuizContent);
    content.questions[0].options[1].id = "q1a1";

    expect(messages(content).join(" ")).toContain("duplicate option ids: q1a1");
  });

  it("rejects a question with fewer than two options", () => {
    const content = structuredClone(testQuizContent);
    content.questions[0].options = [content.questions[0].options[0]];

    expect(safeParseQuizContent(content).success).toBe(false);
  });

  it("rejects an unknown content version", () => {
    expect(safeParseQuizContent(withOverrides({ version: 2 })).success).toBe(
      false,
    );
  });

  it("defaults an outcome link kind to external", () => {
    const content = structuredClone(testQuizContent);
    content.outcomes[0].links = [
      { label: "Shop", url: "https://example.com" },
    ] as never;

    const result = safeParseQuizContent(content);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.outcomes[0].links[0].kind).toBe("external");
    }
  });

  it("rejects a non-URL outcome link", () => {
    const content = structuredClone(testQuizContent);
    content.outcomes[0].links = [{ label: "Shop", url: "#" }] as never;

    expect(safeParseQuizContent(content).success).toBe(false);
  });
});
