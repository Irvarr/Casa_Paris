import type { Locale } from "@/i18n/config";

export interface Sponsorship {
  eventType: "quinceanera" | "wedding";
  key: string;
  label: string;
  labelEs: string;
  about: Record<Locale, string>;
  sortOrder: number;
}

/**
 * What padrinos and madrinas traditionally sponsor. Seeds the catalog in the
 * database and fills the public padrino list, so the two can't drift apart.
 */
export const sponsorships: Sponsorship[] = [
  {
    eventType: "quinceanera",
    key: "vestido",
    label: "Dress",
    labelEs: "Vestido",
    about: {
      en: "The gown. Families often split it between two or more padrinos.",
      es: "El vestido de gala. Muchas familias lo reparten entre dos o más padrinos.",
    },
    sortOrder: 10,
  },
  {
    eventType: "quinceanera",
    key: "tiara",
    label: "Tiara / corona",
    labelEs: "Tiara o corona",
    about: {
      en: "Placed on her head during the coronation, for the step from girl to young woman.",
      es: "Se la ponen en la coronación, como símbolo del paso de niña a señorita.",
    },
    sortOrder: 20,
  },
  {
    eventType: "quinceanera",
    key: "ultima_muneca",
    label: "Last doll (última muñeca)",
    labelEs: "Última muñeca",
    about: {
      en: "The last doll of her childhood. She may keep it or give it to a younger girl in the family.",
      es: "La última muñeca de su niñez. Puede guardarla o regalársela a una niña de la familia.",
    },
    sortOrder: 30,
  },
  {
    eventType: "quinceanera",
    key: "zapatos",
    label: "Shoes (zapatillas)",
    labelEs: "Zapatillas",
    about: {
      en: "Her first heels, swapped for flats in the changing of the shoes, often by her father.",
      es: "Sus primeros tacones. En el cambio de zapatillas, muchas veces se los pone su papá.",
    },
    sortOrder: 40,
  },
  {
    eventType: "quinceanera",
    key: "cojines",
    label: "Cushions",
    labelEs: "Cojines",
    about: {
      en: "The pillow she kneels on at Mass and the ones that carry the tiara and shoes.",
      es: "El cojín donde se hinca en la misa y los que llevan la tiara y las zapatillas.",
    },
    sortOrder: 50,
  },
  {
    eventType: "quinceanera",
    key: "medalla",
    label: "Medal",
    labelEs: "Medalla",
    about: {
      en: "A religious medal, often of the Virgin of Guadalupe, blessed at Mass.",
      es: "Una medalla religiosa, muchas veces de la Virgen de Guadalupe, que se bendice en la misa.",
    },
    sortOrder: 60,
  },
  {
    eventType: "quinceanera",
    key: "anillo",
    label: "Ring",
    labelEs: "Anillo",
    about: {
      en: "A ring blessed at Mass as a sign of her commitment to her faith and family.",
      es: "Un anillo que se bendice en la misa, como compromiso con su fe y su familia.",
    },
    sortOrder: 70,
  },
  {
    eventType: "quinceanera",
    key: "biblia",
    label: "Bible / rosary",
    labelEs: "Biblia y rosario",
    about: {
      en: "The Bible or prayer book and the rosary she carries at Mass.",
      es: "La Biblia o el misal y el rosario que lleva en la misa.",
    },
    sortOrder: 80,
  },
  {
    eventType: "quinceanera",
    key: "ramo",
    label: "Bouquet",
    labelEs: "Ramo",
    about: {
      en: "The bouquet she carries. Some families order a second one to leave for the Virgin Mary.",
      es: "El ramo que lleva. Algunas familias piden otro para dejárselo a la Virgen.",
    },
    sortOrder: 90,
  },
  {
    eventType: "quinceanera",
    key: "pastel",
    label: "Cake",
    labelEs: "Pastel",
    about: {
      en: "The cake, and sometimes the dessert table with it.",
      es: "El pastel y, a veces, también la mesa de postres.",
    },
    sortOrder: 100,
  },
  {
    eventType: "quinceanera",
    key: "flores",
    label: "Flowers",
    labelEs: "Flores",
    about: {
      en: "Church arrangements and table centerpieces.",
      es: "Los arreglos de la iglesia y los centros de mesa.",
    },
    sortOrder: 110,
  },
  {
    eventType: "quinceanera",
    key: "salon",
    label: "Venue",
    labelEs: "Salón",
    about: {
      en: "The hall. It is usually one of the biggest costs, so several padrinos can share it.",
      es: "El lugar de la fiesta. Suele ser de los gastos más grandes, así que se puede repartir.",
    },
    sortOrder: 120,
  },
  {
    eventType: "quinceanera",
    key: "musica",
    label: "Music / DJ",
    labelEs: "Música o DJ",
    about: {
      en: "The DJ, banda or mariachi.",
      es: "El DJ, la banda o el mariachi.",
    },
    sortOrder: 130,
  },
  {
    eventType: "quinceanera",
    key: "fotografia",
    label: "Photography / video",
    labelEs: "Foto y video",
    about: {
      en: "The photo session, the day itself, or the video.",
      es: "La sesión de fotos, el día del evento o el video.",
    },
    sortOrder: 140,
  },
  {
    eventType: "quinceanera",
    key: "invitaciones",
    label: "Invitations",
    labelEs: "Invitaciones",
    about: {
      en: "Printed invitations and thank-you cards.",
      es: "Las invitaciones impresas y las tarjetas de agradecimiento.",
    },
    sortOrder: 150,
  },
  {
    eventType: "quinceanera",
    key: "limosina",
    label: "Limo / transport",
    labelEs: "Limosina o transporte",
    about: {
      en: "The ride to church and to the party, for her and her court.",
      es: "El transporte a la iglesia y a la fiesta, para ella y su corte.",
    },
    sortOrder: 160,
  },
  {
    eventType: "quinceanera",
    key: "brindis",
    label: "Toast",
    labelEs: "Brindis",
    about: {
      en: "The glasses and the drinks for the toast. Sparkling cider is common for the quinceañera.",
      es: "Las copas y la bebida del brindis. Para la quinceañera suele ser sidra sin alcohol.",
    },
    sortOrder: 170,
  },
  {
    eventType: "quinceanera",
    key: "recuerdos",
    label: "Favors (recuerdos)",
    labelEs: "Recuerdos",
    about: {
      en: "The small keepsake every guest takes home.",
      es: "El detalle que cada invitado se lleva a casa.",
    },
    sortOrder: 180,
  },
  {
    eventType: "wedding",
    key: "lazo",
    label: "Lazo",
    labelEs: "Lazo",
    about: {
      en: "A cord or double rosary placed around the couple during the ceremony.",
      es: "El cordón o rosario doble que une a los novios durante la ceremonia.",
    },
    sortOrder: 10,
  },
  {
    eventType: "wedding",
    key: "arras",
    label: "Arras",
    labelEs: "Arras",
    about: {
      en: "Thirteen coins the couple exchange as a promise to share what they have.",
      es: "Trece monedas que los novios se entregan como promesa de compartir lo que tienen.",
    },
    sortOrder: 20,
  },
  {
    eventType: "wedding",
    key: "anillos",
    label: "Rings",
    labelEs: "Anillos",
    about: {
      en: "The wedding bands. These padrinos often hold them until the exchange.",
      es: "Las argollas. Estos padrinos suelen cuidarlas hasta el intercambio.",
    },
    sortOrder: 30,
  },
  {
    eventType: "wedding",
    key: "cojines",
    label: "Cushions",
    labelEs: "Cojines",
    about: {
      en: "The pillows the couple kneel on during the ceremony.",
      es: "Los cojines donde se hincan los novios durante la ceremonia.",
    },
    sortOrder: 40,
  },
  {
    eventType: "wedding",
    key: "biblia",
    label: "Bible / rosary",
    labelEs: "Biblia y rosario",
    about: {
      en: "The Bible and rosary given to the couple for their home.",
      es: "La Biblia y el rosario que se les regalan a los novios para su hogar.",
    },
    sortOrder: 50,
  },
  {
    eventType: "wedding",
    key: "ramo",
    label: "Bouquet",
    labelEs: "Ramo",
    about: {
      en: "The bride’s bouquet, and sometimes a second one for the toss.",
      es: "El ramo de la novia y, a veces, otro para lanzar.",
    },
    sortOrder: 60,
  },
  {
    eventType: "wedding",
    key: "pastel",
    label: "Cake",
    labelEs: "Pastel",
    about: {
      en: "The cake, and sometimes the dessert table with it.",
      es: "El pastel y, a veces, también la mesa de postres.",
    },
    sortOrder: 70,
  },
  {
    eventType: "wedding",
    key: "flores",
    label: "Flowers",
    labelEs: "Flores",
    about: {
      en: "Ceremony arrangements and table centerpieces.",
      es: "Los arreglos de la ceremonia y los centros de mesa.",
    },
    sortOrder: 80,
  },
  {
    eventType: "wedding",
    key: "musica",
    label: "Music / DJ",
    labelEs: "Música o DJ",
    about: {
      en: "The DJ, the band, or the mariachi after the ceremony.",
      es: "El DJ, la banda o el mariachi al salir de la ceremonia.",
    },
    sortOrder: 90,
  },
  {
    eventType: "wedding",
    key: "fotografia",
    label: "Photography / video",
    labelEs: "Foto y video",
    about: {
      en: "The photos, the video, or both.",
      es: "Las fotos, el video o los dos.",
    },
    sortOrder: 100,
  },
  {
    eventType: "wedding",
    key: "brindis",
    label: "Toast",
    labelEs: "Brindis",
    about: {
      en: "The glasses and the drinks for the toast.",
      es: "Las copas y la bebida del brindis.",
    },
    sortOrder: 110,
  },
  {
    eventType: "wedding",
    key: "recuerdos",
    label: "Favors (recuerdos)",
    labelEs: "Recuerdos",
    about: {
      en: "The small keepsake every guest takes home.",
      es: "El detalle que cada invitado se lleva a casa.",
    },
    sortOrder: 120,
  },
];
