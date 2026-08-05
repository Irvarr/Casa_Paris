import type { QuizContent } from "@/lib/quiz/schema";

/**
 * Ported from the earlier Paris Bridal quiz engine. Copy is unchanged.
 *
 * Two deliberate omissions, both of which must be filled in before this quiz is
 * published:
 *   - `links` is empty. The original CTAs were all `"#"` placeholders; real
 *     Shopify collection URLs go here.
 *   - `imageUrl` is omitted rather than pointing at placehold.co, so the result
 *     page doesn't depend on a third-party placeholder service.
 *
 * The old format's `resultMapping` indirection is preserved exactly by
 * `archetypeKeys`: the minimalist outcome absorbs the `modern` and `classic`
 * archetypes, which have no outcome of their own.
 */
export const dressStyleContent: QuizContent = {
  version: 1,
  archetypes: [
    { key: "romantic", label: "Romantic" },
    { key: "ballgown", label: "Ballgown" },
    { key: "boho", label: "Boho" },
    { key: "minimalist", label: "Minimalist" },
    { key: "modern", label: "Modern" },
    { key: "classic", label: "Classic" },
  ],
  questions: [
    {
      id: "q1",
      text: "How would you describe the overall vibe of your wedding?",
      options: [
        {
          id: "q1a1",
          text: "Romantic and intimate — just us and our closest people",
          weights: { romantic: 3, classic: 1 },
        },
        {
          id: "q1a2",
          text: "Grand and celebratory — a full ballroom affair",
          weights: { ballgown: 3, classic: 2 },
        },
        {
          id: "q1a3",
          text: "Relaxed and natural — outdoors or a garden setting",
          weights: { boho: 3, minimalist: 1 },
        },
        {
          id: "q1a4",
          text: "Modern and sleek — a city venue with an editorial feel",
          weights: { minimalist: 3, modern: 2 },
        },
      ],
    },
    {
      id: "q2",
      text: "When you picture yourself walking down the aisle, what do you feel?",
      options: [
        {
          id: "q2a1",
          text: "Like a princess — dramatic and unforgettable",
          weights: { ballgown: 3, romantic: 1 },
        },
        {
          id: "q2a2",
          text: "Effortlessly beautiful — natural and graceful",
          weights: { boho: 2, minimalist: 2 },
        },
        {
          id: "q2a3",
          text: "Timeless and elegant — like a classic film star",
          weights: { classic: 3, romantic: 1 },
        },
        {
          id: "q2a4",
          text: "Bold and confident — turning heads on my terms",
          weights: { modern: 3, minimalist: 1 },
        },
      ],
    },
    {
      id: "q3",
      text: "What matters most to you in a wedding dress?",
      options: [
        {
          id: "q3a1",
          text: "Movement and flow — I want to dance all night",
          weights: { boho: 3, romantic: 2 },
        },
        {
          id: "q3a2",
          text: "Structure and silhouette — I want it to hold its shape perfectly",
          weights: { ballgown: 2, classic: 2 },
        },
        {
          id: "q3a3",
          text: "Clean lines and minimal fuss — beauty in simplicity",
          weights: { minimalist: 3, modern: 2 },
        },
        {
          id: "q3a4",
          text: "Romantic details — lace, flowers, or delicate embroidery",
          weights: { romantic: 3, classic: 1 },
        },
      ],
    },
    {
      id: "q4",
      text: "What's your relationship with accessories?",
      options: [
        {
          id: "q4a1",
          text: "The dress IS the statement — minimal accessories",
          weights: { minimalist: 3, modern: 1 },
        },
        {
          id: "q4a2",
          text: "A beautiful veil and soft florals complete the look",
          weights: { romantic: 3, boho: 1 },
        },
        {
          id: "q4a3",
          text: "A tiara or cathedral veil — go big or go home",
          weights: { ballgown: 3, classic: 1 },
        },
        {
          id: "q4a4",
          text: "Effortless layers — maybe a jacket or statement earrings",
          weights: { boho: 2, modern: 2 },
        },
      ],
    },
    {
      id: "q5",
      text: "Which fabric speaks to you most?",
      options: [
        {
          id: "q5a1",
          text: "Chiffon or organza — light and airy",
          weights: { boho: 3, romantic: 1 },
        },
        {
          id: "q5a2",
          text: "Duchess satin or mikado — structured and luxurious",
          weights: { ballgown: 2, classic: 2 },
        },
        {
          id: "q5a3",
          text: "Lace — whether it's delicate or dramatic",
          weights: { romantic: 3, classic: 1 },
        },
        {
          id: "q5a4",
          text: "Crepe — understated, smooth, and sophisticated",
          weights: { minimalist: 3, modern: 2 },
        },
      ],
    },
    {
      id: "q6",
      text: "If your wedding dress were a film, it would be:",
      options: [
        {
          id: "q6a1",
          text: "Pride & Prejudice — timeless romance with soft elegance",
          weights: { romantic: 3, classic: 2 },
        },
        {
          id: "q6a2",
          text: "Cinderella — full skirts, magic, and a fairytale moment",
          weights: { ballgown: 3, romantic: 1 },
        },
        {
          id: "q6a3",
          text: "Midsommar — flowy, ethereal, connected to nature",
          weights: { boho: 3, minimalist: 1 },
        },
        {
          id: "q6a4",
          text: "The First Monday in May — fashion-forward and iconic",
          weights: { modern: 3, minimalist: 2 },
        },
      ],
    },
  ],
  outcomes: [
    {
      key: "romantic",
      title: "The Romantic",
      description:
        "You're drawn to soft florals, flowing silhouettes, and the kind of dress that feels like a love letter. Think A-line lace gowns with sweetheart necklines and delicate details that whisper rather than shout. You want your wedding to feel like stepping into a dream.",
      archetypeKeys: ["romantic"],
      links: [],
    },
    {
      key: "ballgown",
      title: "The Ballgown Bride",
      description:
        "You've always known you wanted a moment — and a ballgown gives you exactly that. Full skirts, structured bodices, and the kind of entrance that stops the room. You're here for the drama, the grandeur, and every single breath-taking step down that aisle.",
      archetypeKeys: ["ballgown"],
      links: [],
    },
    {
      key: "boho",
      title: "The Free Spirit",
      description:
        "You want to feel like yourself on your wedding day — and that means movement, texture, and a dress that dances with you. Flowy chiffon, botanical lace, or a relaxed fit-and-flare. Your style is effortless and perfectly you.",
      archetypeKeys: ["boho"],
      links: [],
    },
    {
      key: "minimalist",
      title: "The Modern Minimalist",
      description:
        "Clean lines, exquisite fabric, and zero fuss. You believe in the power of simplicity — a perfectly cut crepe gown or a sleek column dress that lets your confidence do the talking. Understated is not the same as boring: it's the chicest choice you can make.",
      archetypeKeys: ["minimalist", "modern", "classic"],
      links: [],
    },
  ],
  // Ties favor the more distinctive silhouette over the catch-all.
  tieBreak: ["ballgown", "romantic", "boho", "modern", "minimalist", "classic"],
};
