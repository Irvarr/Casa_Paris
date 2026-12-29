import type { Locale } from "@/i18n/config";

export interface Faq {
  q: string;
  a: string;
}

/**
 * Answers shown on the tool pages and in their structured data. They describe
 * customs and advice only: no prices or statistics we can't source.
 */
export const toolFaqs: Record<
  "padrino-list" | "budget-calculator" | "planning-timeline",
  Record<Locale, Faq[]>
> = {
  "padrino-list": {
    en: [
      {
        q: "What is a padrino or madrina at a quinceañera?",
        a: "A padrino (man) or madrina (woman) is a relative or close friend who sponsors one part of the celebration, such as the tiara, the cake or the music. It's an honor as well as help with the cost, and they're usually named in the invitation or during the party.",
      },
      {
        q: "How many padrinos can a quinceañera have?",
        a: "As many as the family wants. Some have one couple who are the padrinos de honor, and others name a padrino for each item. If something is expensive, several padrinos can share it.",
      },
      {
        q: "What are padrinos de honor?",
        a: "They're the main sponsors. They're often the godparents from her baptism or a couple the family admires, and they stand beside her at Mass and have a place of honor at the party.",
      },
      {
        q: "How do I ask someone to be a padrino?",
        a: "Ask in person or by phone, early, and say exactly what you'd like them to sponsor and about how much it costs. Give them an easy way to say no or to choose something smaller.",
      },
      {
        q: "Do weddings have padrinos too?",
        a: "Yes. At many Mexican and Latino weddings, padrinos sponsor the lazo, the arras, the rings, the cushions, the cake or the music.",
      },
    ],
    es: [
      {
        q: "¿Qué hace un padrino o una madrina de quinceañera?",
        a: "Es un familiar o amigo cercano que apadrina una parte de la fiesta, como la tiara, el pastel o la música. Es un honor además de una ayuda con los gastos, y casi siempre se les nombra en la invitación o durante la fiesta.",
      },
      {
        q: "¿Cuántos padrinos puede tener una quinceañera?",
        a: "Los que la familia quiera. Hay quienes tienen solo una pareja de padrinos de honor y quienes nombran un padrino para cada cosa. Si algo cuesta mucho, lo pueden compartir varios.",
      },
      {
        q: "¿Qué son los padrinos de honor?",
        a: "Son los padrinos principales. Muchas veces son sus padrinos de bautizo o una pareja que la familia admira. La acompañan en la misa y tienen un lugar especial en la fiesta.",
      },
      {
        q: "¿Cómo le pido a alguien que sea padrino?",
        a: "Pídeselo en persona o por teléfono, con tiempo, y dile exactamente qué te gustaría que apadrinara y más o menos cuánto cuesta. Que sea fácil decir que no o elegir algo más pequeño.",
      },
      {
        q: "¿En las bodas también hay padrinos?",
        a: "Sí. En muchas bodas mexicanas y latinas los padrinos regalan el lazo, las arras, los anillos, los cojines, el pastel o la música.",
      },
    ],
  },
  "budget-calculator": {
    en: [
      {
        q: "What should I pay for first?",
        a: "The hall, because it sets the date and the number of guests. Then the photographer and the music, since the good ones book up early. Leave favors and decorations for later, when you know what's left.",
      },
      {
        q: "How do I count what padrinos cover?",
        a: "Write the full price of each item, then mark the ones a padrino has agreed to pay. The calculator takes them off what your family pays. Until someone says yes, count it as your own cost.",
      },
      {
        q: "What costs do families forget?",
        a: "Service fees and tax on the hall and the food, tips, alterations, postage, overtime for the DJ and the photographer, and food for the people working your event. Ask for each one in writing before you sign.",
      },
      {
        q: "How can I spend less?",
        a: "The number of guests changes the cost more than anything else, since food, tables, invitations and favors all depend on it. After that, compare a Friday or Sunday with a Saturday, and ask which months are cheaper.",
      },
    ],
    es: [
      {
        q: "¿Qué debo pagar primero?",
        a: "El salón, porque de ahí salen la fecha y el número de invitados. Después el fotógrafo y la música, porque los buenos se apartan pronto. Deja los recuerdos y la decoración para cuando sepas cuánto te queda.",
      },
      {
        q: "¿Cómo cuento lo que cubren los padrinos?",
        a: "Pon el precio completo de cada cosa y marca las que un padrino ya aceptó pagar. La calculadora las descuenta de lo que paga tu familia. Mientras nadie diga que sí, cuéntalo como gasto tuyo.",
      },
      {
        q: "¿Qué gastos se les olvidan a las familias?",
        a: "El servicio y los impuestos del salón y la comida, las propinas, los arreglos del vestido, los timbres postales, las horas extra del DJ y del fotógrafo, y la comida de quienes trabajan en tu evento. Pide cada uno por escrito antes de firmar.",
      },
      {
        q: "¿Cómo puedo gastar menos?",
        a: "Lo que más cambia el costo es el número de invitados, porque de ahí dependen la comida, las mesas, las invitaciones y los recuerdos. Después, compara un viernes o domingo con un sábado y pregunta qué meses son más baratos.",
      },
    ],
  },
  "planning-timeline": {
    en: [
      {
        q: "How far ahead should I start planning a quinceañera?",
        a: "A year is comfortable, mostly because halls, photographers and the church fill up early. With less time you can still do it: book the church and the hall first, then follow the same order in fewer weeks.",
      },
      {
        q: "When should I talk to the church?",
        a: "Before you sign with the hall. Many parishes ask for classes, a retreat or proof of sacraments, and only offer certain dates for a quinceañera Mass.",
      },
      {
        q: "When should I order the dress?",
        a: "About six to nine months ahead. A made-to-order gown can take months to arrive, and alterations need several weeks after that.",
      },
      {
        q: "When do the chambelanes and damas start rehearsing?",
        a: "Around six months before gives a court with school and jobs enough time to learn the vals and a surprise dance without rushing.",
      },
    ],
    es: [
      {
        q: "¿Con cuánto tiempo empiezo a planear una quinceañera?",
        a: "Un año es cómodo, sobre todo porque los salones, los fotógrafos y la iglesia se llenan pronto. Con menos tiempo también se puede: aparta primero la iglesia y el salón, y sigue el mismo orden en menos semanas.",
      },
      {
        q: "¿Cuándo hablo con la iglesia?",
        a: "Antes de firmar con el salón. Muchas parroquias piden pláticas, un retiro o comprobantes de sacramentos, y solo dan ciertas fechas para misas de quinceañera.",
      },
      {
        q: "¿Cuándo encargo el vestido?",
        a: "Entre seis y nueve meses antes. Un vestido sobre pedido puede tardar meses en llegar, y después los arreglos toman varias semanas.",
      },
      {
        q: "¿Cuándo empiezan a ensayar los chambelanes y las damas?",
        a: "Unos seis meses antes. Así una corte con escuela y trabajo tiene tiempo de aprender el vals y el baile sorpresa sin prisas.",
      },
    ],
  },
};
