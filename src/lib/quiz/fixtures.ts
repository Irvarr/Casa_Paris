import type { QuizContent } from "./schema";

/** Minimal valid content used across scoring and schema tests. */
export const testQuizContent: QuizContent = {
  version: 1,
  archetypes: [
    { key: "romantic", label: "The Romantic" },
    { key: "ballgown", label: "The Ballgown" },
    { key: "minimalist", label: "The Minimalist" },
  ],
  questions: [
    {
      id: "q1",
      text: "How would you describe the vibe of your day?",
      options: [
        { id: "q1a1", text: "Soft and intimate", weights: { romantic: 3 } },
        { id: "q1a2", text: "Grand ballroom", weights: { ballgown: 3 } },
        { id: "q1a3", text: "Sleek and modern", weights: { minimalist: 3 } },
      ],
    },
    {
      id: "q2",
      text: "Pick a fabric.",
      options: [
        {
          id: "q2a1",
          text: "Lace",
          weights: { romantic: 2, ballgown: 1 },
        },
        { id: "q2a2", text: "Crepe", weights: { minimalist: 2 } },
      ],
    },
  ],
  outcomes: [
    {
      key: "romantic",
      title: "The Romantic",
      description: "Soft florals and flowing silhouettes.",
      archetypeKeys: ["romantic"],
      links: [],
    },
    {
      key: "ballgown",
      title: "The Ballgown",
      description: "Full skirts and a proper entrance.",
      archetypeKeys: ["ballgown"],
      links: [],
    },
    {
      key: "minimalist",
      title: "The Minimalist",
      description: "Clean lines, nothing extra.",
      archetypeKeys: ["minimalist"],
      links: [],
    },
  ],
  tieBreak: ["ballgown", "romantic", "minimalist"],
};
