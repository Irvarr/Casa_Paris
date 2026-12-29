import { dressStyleContent } from "./dress-style";
import { translateQuiz } from "./translate";
import { veilStyleContent } from "./veil-style";

export const dressStyleSpanish = translateQuiz(dressStyleContent, {
  archetypes: {
    romantic: "Romántica",
    ballgown: "Princesa",
    boho: "Bohemia",
    minimalist: "Minimalista",
    modern: "Moderna",
    classic: "Clásica",
  },
  questions: {
    q1: [
      "¿Cómo describirías el ambiente de tu boda?",
      "Romántica e íntima: nosotros y nuestra gente más cercana",
      "Grande y festiva, en un salón de gala",
      "Relajada y natural, al aire libre o en un jardín",
      "Moderna y elegante, en la ciudad y con aire de revista",
    ],
    q2: [
      "Cuando te imaginas caminando al altar, ¿qué sientes?",
      "Que soy una princesa: dramática e inolvidable",
      "Que me veo bonita sin esfuerzo, natural y con gracia",
      "Que soy elegante y atemporal, como estrella de cine clásico",
      "Que voy segura y atrevida, y todos voltean a verme",
    ],
    q3: [
      "¿Qué es lo que más te importa en un vestido de novia?",
      "Que se mueva: quiero bailar toda la noche",
      "La estructura y la silueta: que no pierda la forma",
      "Líneas limpias y pocos adornos: la belleza de lo sencillo",
      "Los detalles románticos: encaje, flores o bordados finos",
    ],
    q4: [
      "¿Cómo te llevas con los accesorios?",
      "El vestido lo dice todo: accesorios, los mínimos",
      "Un velo bonito y flores suaves completan el look",
      "Tiara o velo catedral: todo en grande",
      "Capas sin esfuerzo: una chaqueta o unos aretes que llamen la atención",
    ],
    q5: [
      "¿Qué tela te gusta más?",
      "Chifón u organza: ligera y vaporosa",
      "Satén duquesa o mikado: con cuerpo y lujosa",
      "Encaje, delicado o dramático",
      "Crepé: discreto, suave y sofisticado",
    ],
    q6: [
      "Si tu vestido fuera una película, sería:",
      "Orgullo y prejuicio: romance clásico y elegancia suave",
      "Cenicienta: faldas amplias, magia y cuento de hadas",
      "Midsommar: vaporoso, etéreo y cerca de la naturaleza",
      "The First Monday in May: vanguardista e icónico",
    ],
  },
  outcomes: {
    romantic: {
      title: "La romántica",
      description:
        "Te atraen las flores suaves, las siluetas con caída y los vestidos que parecen una carta de amor. Piensa en vestidos línea A de encaje, con escote corazón y detalles delicados que susurran en vez de gritar. Quieres que tu boda se sienta como entrar en un sueño.",
    },
    ballgown: {
      title: "La novia princesa",
      description:
        "Siempre supiste que querías tu gran momento, y un vestido de princesa te lo da. Faldas amplias, corpiños con estructura y una entrada que detiene a todo el salón. Te gusta el drama, la grandeza y cada paso hacia el altar.",
    },
    boho: {
      title: "El espíritu libre",
      description:
        "El día de tu boda quieres sentirte tú, y eso significa movimiento, textura y un vestido que baile contigo. Chifón con caída, encaje botánico o un corte sirena relajado. Tu estilo no se esfuerza y es completamente tuyo.",
    },
    minimalist: {
      title: "La minimalista moderna",
      description:
        "Líneas limpias, una tela exquisita y nada de más. Crees en la fuerza de lo sencillo: un vestido de crepé con un corte perfecto o una columna que deja hablar a tu seguridad. Discreto no es aburrido: es lo más elegante que puedes elegir.",
    },
  },
});

export const veilStyleSpanish = translateQuiz(veilStyleContent, {
  archetypes: {
    cathedral: "Catedral",
    blusher: "Corto sobre el rostro",
    noveil: "Sin velo",
    classic: "Clásica",
  },
  questions: {
    v1: [
      "Cuando te imaginas caminando al altar, ¿qué llevas detrás?",
      "Una cola de tul dramática que llena todo el pasillo",
      "Un velo suave que me roza la cara y apenas pasa los hombros",
      "Nada: quiero moverme con total libertad",
    ],
    v2: [
      "El lugar de tu boda es:",
      "Una gran catedral, un salón de gala o una hacienda",
      "Una capilla íntima, un jardín o un lugar pequeño con encanto",
      "Una playa, una terraza, un bosque o algún lugar al aire libre",
    ],
    v3: [
      "¿Qué momento te importa más?",
      "Cuando mi pareja me levante el velo en el altar",
      "La entrada: todo el drama de la caminata",
      "El baile: quiero moverme toda la noche",
    ],
  },
  outcomes: {
    cathedral: {
      title: "El velo catedral",
      description:
        "Lo tuyo es una gran entrada. El velo catedral te sigue con un drama natural, llena un pasillo amplio y hace que todos volteen. Es el velo que siempre imaginaste.",
    },
    blusher: {
      title: "El velo sobre el rostro",
      description:
        "Romántico e íntimo, este velo vive para el momento en que lo levantan. Suaviza tu rostro, le da un toque de misterio y regala una de las fotos más bonitas de cualquier boda. Un clásico en el mejor sentido.",
    },
    noveil: {
      title: "La novia sin velo",
      description:
        "No necesitas un velo para llamar la atención: ya la tienes. Flores, un tocado escultural o simplemente tu vestido. Tu look es distinto y es tuyo.",
    },
  },
});
