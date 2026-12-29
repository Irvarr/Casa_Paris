import type { QuizContent } from "@/lib/quiz/schema";

import { translateQuiz } from "./translate";

/** `shopCollection` handles are suggestions: results show products once they exist. */
export const quinceStyleContent: QuizContent = {
  version: 1,
  archetypes: [
    { key: "royal", label: "Royal" },
    { key: "garden", label: "Garden" },
    { key: "charra", label: "Charra" },
    { key: "modern", label: "Modern" },
  ],
  questions: [
    {
      id: "entrance",
      text: "The doors open and everyone turns around. How do you come in?",
      options: [
        { id: "a", text: "Slowly, under the lights, with my whole court waiting", weights: { royal: 3 } },
        { id: "b", text: "Through an arch of flowers, smiling at everybody", weights: { garden: 3 } },
        { id: "c", text: "With mariachi, and maybe on a horse", weights: { charra: 3 } },
        { id: "d", text: "With my favorite song and my own choreography", weights: { modern: 3 } },
      ],
    },
    {
      id: "color",
      text: "Which colors feel most like you?",
      options: [
        { id: "a", text: "Burgundy, royal blue or emerald with gold", weights: { royal: 3, charra: 1 } },
        { id: "b", text: "Lilac, blush, sage or sky blue", weights: { garden: 3 } },
        { id: "c", text: "Red, black, white and bright embroidery", weights: { charra: 3 } },
        { id: "d", text: "Silver, black, or one color from head to toe", weights: { modern: 3, royal: 1 } },
      ],
    },
    {
      id: "dress",
      text: "Pick the skirt.",
      options: [
        { id: "a", text: "As wide as possible, with a train", weights: { royal: 3 } },
        { id: "b", text: "Full, with 3D flowers and soft tulle", weights: { garden: 3, royal: 1 } },
        { id: "c", text: "Ruffles and embroidery that tell where I'm from", weights: { charra: 3 } },
        { id: "d", text: "One that comes off, so I can dance", weights: { modern: 3 } },
      ],
    },
    {
      id: "court",
      text: "What does your court look like?",
      options: [
        { id: "a", text: "Many pairs, all perfectly matched", weights: { royal: 3 } },
        { id: "b", text: "My closest friends, each in a slightly different tone", weights: { garden: 2, modern: 1 } },
        { id: "c", text: "Charro suits and boots", weights: { charra: 3 } },
        { id: "d", text: "Just a few people, or nobody. The night is mine", weights: { modern: 3 } },
      ],
    },
    {
      id: "moment",
      text: "Which moment will you remember forever?",
      options: [
        { id: "a", text: "When they place the crown on my head", weights: { royal: 3 } },
        { id: "b", text: "Dancing with my dad", weights: { garden: 2, charra: 1 } },
        { id: "c", text: "Everyone singing with the banda at midnight", weights: { charra: 3 } },
        { id: "d", text: "The surprise dance", weights: { modern: 3 } },
      ],
    },
    {
      id: "decor",
      text: "What's on the tables?",
      options: [
        { id: "a", text: "Candelabras and tall centerpieces", weights: { royal: 3 } },
        { id: "b", text: "Fresh flowers and butterflies", weights: { garden: 3 } },
        { id: "c", text: "Papel picado, Talavera and bright flowers", weights: { charra: 3 } },
        { id: "d", text: "Neon, mirrors and a great photo spot", weights: { modern: 3 } },
      ],
    },
  ],
  outcomes: [
    {
      key: "royal",
      title: "Royal Quinceañera",
      description:
        "You want the big moment, and you should have it: a wide ball gown, a tall tiara, a court in perfect formation and a vals that gives everyone goosebumps. Choose one deep color and gold, and let the coronation be the heart of the night. A padrino de tiara is the first person to ask.",
      archetypeKeys: ["royal"],
      links: [],
      shopCollection: "quince-royal",
    },
    {
      key: "garden",
      title: "Garden Quinceañera",
      description:
        "Soft, bright and full of flowers. Think lilac or blush tulle, 3D petals, butterflies on the cake and light coming through the windows. Hold the party in a garden or a hall with big windows, and ask a madrina de flores to help you bring it to life.",
      archetypeKeys: ["garden"],
      links: [],
      shopCollection: "quince-garden",
    },
    {
      key: "charra",
      title: "Quinceañera Charra",
      description:
        "Your roots are the theme. Embroidery, ruffles, boots under the dress, chambelanes in charro suits and mariachi at the door. Fill the tables with papel picado and Talavera, and give your grandparents a front-row seat. This one is for them too.",
      archetypeKeys: ["charra"],
      links: [],
      shopCollection: "quince-charra",
    },
    {
      key: "modern",
      title: "Modern Quinceañera",
      description:
        "You're keeping the meaning and changing the rules. A dress that transforms, a small court or none, a choreography people will talk about, and photos that look like a magazine. Keep two or three traditions that matter to you and make each one count.",
      archetypeKeys: ["modern"],
      links: [],
      shopCollection: "quince-modern",
    },
  ],
  tieBreak: ["charra", "garden", "modern", "royal"],
};

export const quinceStyleSpanish = translateQuiz(quinceStyleContent, {
  archetypes: { royal: "Real", garden: "Jardín", charra: "Charra", modern: "Moderna" },
  questions: {
    entrance: [
      "Se abren las puertas y todos voltean. ¿Cómo entras?",
      "Despacio, bajo las luces, con toda mi corte esperándome",
      "Por un arco de flores, saludando a todos",
      "Con mariachi, y quizá a caballo",
      "Con mi canción favorita y mi propia coreografía",
    ],
    color: [
      "¿Qué colores se parecen más a ti?",
      "Vino, azul rey o esmeralda con dorado",
      "Lila, rosa claro, verde salvia o azul cielo",
      "Rojo, negro, blanco y bordados de colores",
      "Plateado, negro o un solo color de pies a cabeza",
    ],
    dress: [
      "Elige la falda.",
      "Lo más amplia posible, con cola",
      "Amplia, con flores en 3D y tul suave",
      "Con holanes y bordados que digan de dónde vengo",
      "Una que se quite, para poder bailar",
    ],
    court: [
      "¿Cómo es tu corte?",
      "Muchas parejas, todas perfectamente iguales",
      "Mis mejores amigas, cada una en un tono un poco distinto",
      "Trajes de charro y botas",
      "Pocas personas, o nadie. La noche es mía",
    ],
    moment: [
      "¿Qué momento vas a recordar siempre?",
      "Cuando me pongan la corona",
      "El baile con mi papá",
      "Todos cantando con la banda a medianoche",
      "El baile sorpresa",
    ],
    decor: [
      "¿Qué hay en las mesas?",
      "Candelabros y centros de mesa altos",
      "Flores naturales y mariposas",
      "Papel picado, Talavera y flores de colores",
      "Neón, espejos y un buen lugar para las fotos",
    ],
  },
  outcomes: {
    royal: {
      title: "Quinceañera real",
      description:
        "Quieres el gran momento, y lo mereces: vestido amplio, tiara alta, la corte en formación perfecta y un vals que ponga la piel chinita. Elige un solo color intenso con dorado y deja que la coronación sea el corazón de la noche. A la primera persona que hay que pedirle es al padrino de tiara.",
    },
    garden: {
      title: "Quinceañera de jardín",
      description:
        "Suave, luminosa y llena de flores. Piensa en tul lila o rosa, pétalos en 3D, mariposas en el pastel y luz entrando por las ventanas. Haz la fiesta en un jardín o en un salón con ventanales, y pídele a una madrina de flores que te ayude a darle vida.",
    },
    charra: {
      title: "Quinceañera charra",
      description:
        "Tus raíces son el tema. Bordados, holanes, botas debajo del vestido, chambelanes de charro y mariachi en la puerta. Llena las mesas de papel picado y Talavera, y sienta a tus abuelos hasta adelante. Esta fiesta también es para ellos.",
    },
    modern: {
      title: "Quinceañera moderna",
      description:
        "Te quedas con el significado y cambias las reglas. Un vestido que se transforma, una corte chica o ninguna, una coreografía de la que todos hablen y fotos de revista. Quédate con dos o tres tradiciones que te importen y haz que cada una cuente.",
    },
  },
});
