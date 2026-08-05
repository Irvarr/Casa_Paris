import type { QuizContent } from "@/lib/quiz/schema";

/**
 * Ported from the earlier Paris Bridal quiz engine. Copy is unchanged.
 * As with dress-style, `links` must be filled in with real Shopify collection
 * URLs before publishing — the originals were `"#"` placeholders.
 *
 * The `classic` archetype has no outcome of its own; the blusher outcome claims
 * it, matching the original `resultMapping`.
 */
export const veilStyleContent: QuizContent = {
  version: 1,
  archetypes: [
    { key: "cathedral", label: "Cathedral" },
    { key: "blusher", label: "Blusher" },
    { key: "noveil", label: "No veil" },
    { key: "classic", label: "Classic" },
  ],
  questions: [
    {
      id: "v1",
      text: "When you picture your walk down the aisle, what's behind you?",
      options: [
        {
          id: "v1a1",
          text: "A dramatic train of tulle that fills the entire aisle",
          weights: { cathedral: 3, classic: 1 },
        },
        {
          id: "v1a2",
          text: "A soft veil that grazes my face and falls just past my shoulders",
          weights: { blusher: 3, classic: 1 },
        },
        {
          id: "v1a3",
          text: "Nothing — I want total freedom and movement",
          weights: { noveil: 3 },
        },
      ],
    },
    {
      id: "v2",
      text: "Your venue is:",
      options: [
        {
          id: "v2a1",
          text: "A grand cathedral, ballroom, or formal estate",
          weights: { cathedral: 3 },
        },
        {
          id: "v2a2",
          text: "An intimate chapel, garden, or boutique venue",
          weights: { blusher: 2, classic: 1 },
        },
        {
          id: "v2a3",
          text: "A beach, rooftop, forest, or outdoor space",
          weights: { noveil: 3, blusher: 1 },
        },
      ],
    },
    {
      id: "v3",
      text: "Which moment matters most to you?",
      options: [
        {
          id: "v3a1",
          text: "The reveal — being unveiled by my partner at the altar",
          weights: { blusher: 3, classic: 1 },
        },
        {
          id: "v3a2",
          text: "The entrance — the full-length drama of the walk",
          weights: { cathedral: 3 },
        },
        {
          id: "v3a3",
          text: "The dancing — I want to move freely all night long",
          weights: { noveil: 3 },
        },
      ],
    },
  ],
  outcomes: [
    {
      key: "cathedral",
      title: "The Cathedral Veil",
      description:
        "You were made for a grand entrance. A cathedral veil trails behind you with effortless drama, perfectly scaled to fill a wide aisle and turn every head in the room. This is the veil you've always imagined.",
      archetypeKeys: ["cathedral"],
      links: [],
    },
    {
      key: "blusher",
      title: "The Blusher Veil",
      description:
        "Romantic and intimate, the blusher veil is all about the moment of reveal. It softens your face, adds a sense of mystery, and creates one of the most photographed moments of any wedding. Timeless in the best way.",
      archetypeKeys: ["blusher", "classic"],
      links: [],
    },
    {
      key: "noveil",
      title: "The Veil-Free Bride",
      description:
        "You don't need a veil to make a statement — you already are one. Florals, a sculptural hair piece, or simply your dress doing all the talking. Your wedding look is distinctly, beautifully yours.",
      archetypeKeys: ["noveil"],
      links: [],
    },
  ],
  tieBreak: ["cathedral", "blusher", "noveil", "classic"],
};
