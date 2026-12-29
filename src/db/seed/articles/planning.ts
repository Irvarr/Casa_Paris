import type { ArticleSubmission } from "@/lib/articles/schema";

/** Guides about planning a quinceañera. No prices or statistics we can't source. */
export const planningGuides: ArticleSubmission[] = [
  {
    locale: "en",
    slug: "how-to-plan-a-quinceanera",
    translationKey: "plan-quince",
    article: {
      title: "How to Plan a Quinceañera, Step by Step",
      description:
        "How to plan a quinceañera from a year out to the week before: what to book first, what can wait, and how to plan one in six months or less.",
      answer:
        "Start about a year ahead. First agree on a budget and a guest count, then book the church and the hall for the same day. Next come the photographer, the music and the padrinos. Order the dress six to nine months before, begin rehearsing the vals around six months before, and send invitations six to eight weeks ahead.",
      topic: "planning",
      eventType: "quinceanera",
      blocks: [
        { type: "heading", text: "First, three decisions" },
        {
          type: "list",
          ordered: true,
          items: [
            "**How much you can spend** without borrowing. Our [budget calculator](/tools/budget-calculator) gives you a starting split.",
            "**How many people.** Food, tables, invitations and favors all follow from this number.",
            "**What she wants most.** Ask her to choose three things that matter to her. Protect those, and keep the rest simple.",
          ],
        },
        { type: "heading", text: "12 to 9 months before" },
        {
          type: "list",
          items: [
            "Talk to the church before you sign with a hall. Ask about classes, documents and available dates.",
            "Visit halls and ask for the full price in writing: tax, service, overtime, security and whether you can bring your own food.",
            "Book the photographer and the music.",
            "Write your [padrino list](/tools/padrino-list) and start asking.",
            "Choose the damas and chambelanes.",
          ],
        },
        { type: "heading", text: "9 to 6 months before" },
        {
          type: "list",
          items: [
            "Try on dresses, and order one with time to spare for alterations.",
            "Choose the court's colors and clothes.",
            "Hire a choreographer if you want one, and set a rehearsal schedule everyone can keep.",
            "Book the cake, flowers and decorations.",
          ],
        },
        { type: "heading", text: "3 months to 1 month before" },
        {
          type: "list",
          items: [
            "Close the guest list and send the invitations.",
            "Do the first fitting, wearing the shoes she'll use that day.",
            "Confirm each padrino and what they're giving.",
            "Plan the order of the party with the DJ or master of ceremonies.",
            "Call everyone who hasn't replied, then do the seating.",
          ],
        },
        { type: "heading", text: "The last week" },
        {
          type: "list",
          items: [
            "Confirm arrival times with every vendor.",
            "Give one relative the list of phone numbers and the final payments, in labeled envelopes. It shouldn't be the parents.",
            "Pack a small bag: safety pins, tissues, flats, snacks, water, a phone charger.",
            "Sleep. Everything that isn't ready by Friday can be left out.",
          ],
        },
        { type: "tool", tool: "planning-timeline" },
        { type: "heading", text: "If you have six months or less" },
        {
          type: "paragraph",
          text: "Follow the same order in fewer weeks. Look at Fridays and Sundays, choose a dress that's ready to take home, keep the court small or skip it, and send digital invitations. Many of the best parties come together this way.",
        },
      ],
      faqs: [
        {
          q: "Does a quinceañera have to be on her birthday?",
          a: "No. Most families choose a Saturday near the birthday, depending on the church and the hall. Some wait for the summer or for a relative who is traveling.",
        },
        {
          q: "Do we need a Mass?",
          a: "Not everyone has one. Some families choose a blessing at home or at the hall, and others go straight to the party.",
        },
        {
          q: "Who plans a quinceañera?",
          a: "Usually the parents with the quinceañera, helped by padrinos, aunts and grandmothers. Share the work: give each person one clear task and a date.",
        },
      ],
      related: ["quince-budget", "quince-traditions", "quince-padrinos"],
    },
  },
  {
    locale: "es",
    slug: "como-organizar-una-quinceanera",
    translationKey: "plan-quince",
    article: {
      title: "Cómo organizar una quinceañera paso a paso",
      description:
        "Cómo organizar una quinceañera desde un año antes hasta la última semana: qué apartar primero, qué puede esperar y cómo hacerla en seis meses o menos.",
      answer:
        "Empieza más o menos un año antes. Primero decidan el presupuesto y cuántos invitados, y luego aparten la iglesia y el salón para el mismo día. Siguen el fotógrafo, la música y los padrinos. Encarga el vestido de seis a nueve meses antes, empieza a ensayar el vals unos seis meses antes y manda las invitaciones de seis a ocho semanas antes.",
      topic: "planning",
      eventType: "quinceanera",
      blocks: [
        { type: "heading", text: "Primero, tres decisiones" },
        {
          type: "list",
          ordered: true,
          items: [
            "**Cuánto pueden gastar** sin endeudarse. Nuestra [calculadora de presupuesto](/tools/budget-calculator) les da un punto de partida.",
            "**Cuántas personas.** De ese número salen la comida, las mesas, las invitaciones y los recuerdos.",
            "**Qué es lo que ella más quiere.** Pídele que elija tres cosas importantes. Cuiden esas y dejen lo demás sencillo.",
          ],
        },
        { type: "heading", text: "De 12 a 9 meses antes" },
        {
          type: "list",
          items: [
            "Hablen con la iglesia antes de firmar con el salón. Pregunten por pláticas, documentos y fechas disponibles.",
            "Visiten salones y pidan el precio completo por escrito: impuestos, servicio, horas extra, seguridad y si pueden llevar su comida.",
            "Aparten al fotógrafo y la música.",
            "Hagan su [lista de padrinos](/tools/padrino-list) y empiecen a pedirlos.",
            "Elijan a las damas y los chambelanes.",
          ],
        },
        { type: "heading", text: "De 9 a 6 meses antes" },
        {
          type: "list",
          items: [
            "Vayan a probarse vestidos y encarguen uno con tiempo de sobra para los arreglos.",
            "Elijan los colores y la ropa de la corte.",
            "Contraten coreógrafo si lo quieren y pongan un horario de ensayos que todos puedan cumplir.",
            "Aparten el pastel, las flores y la decoración.",
          ],
        },
        { type: "heading", text: "De 3 meses a 1 mes antes" },
        {
          type: "list",
          items: [
            "Cierren la lista de invitados y manden las invitaciones.",
            "Hagan la primera prueba del vestido con los zapatos que va a usar ese día.",
            "Confirmen con cada padrino qué va a dar.",
            "Planeen el orden de la fiesta con el DJ o el maestro de ceremonias.",
            "Llamen a quienes no han contestado y luego acomoden las mesas.",
          ],
        },
        { type: "heading", text: "La última semana" },
        {
          type: "list",
          items: [
            "Confirmen la hora de llegada de cada proveedor.",
            "Denle a un familiar la lista de teléfonos y los pagos finales en sobres con nombre. Que no sean los papás.",
            "Preparen una bolsita: seguros, pañuelos, zapatos bajos, algo de comer, agua y un cargador.",
            "Duerman. Lo que no esté listo el viernes se puede quedar fuera.",
          ],
        },
        { type: "tool", tool: "planning-timeline" },
        { type: "heading", text: "Si tienen seis meses o menos" },
        {
          type: "paragraph",
          text: "Sigan el mismo orden en menos semanas. Busquen viernes y domingos, elijan un vestido que ya esté listo para llevar, tengan una corte chica o ninguna y manden invitaciones digitales. Muchas fiestas bonitas se arman así.",
        },
      ],
      faqs: [
        {
          q: "¿La fiesta tiene que ser el día de su cumpleaños?",
          a: "No. Casi todas las familias eligen un sábado cercano, según la iglesia y el salón. Hay quienes esperan al verano o a un familiar que viene de lejos.",
        },
        {
          q: "¿Tiene que haber misa?",
          a: "No todas las familias la hacen. Algunas prefieren una bendición en casa o en el salón, y otras van directo a la fiesta.",
        },
        {
          q: "¿Quién organiza la quinceañera?",
          a: "Casi siempre los papás junto con la quinceañera, con ayuda de padrinos, tías y abuelas. Repartan el trabajo: a cada persona, una tarea clara y una fecha.",
        },
      ],
      related: ["quince-budget", "quince-traditions", "quince-padrinos"],
    },
  },
  {
    locale: "en",
    slug: "quinceanera-traditions-order",
    translationKey: "quince-traditions",
    article: {
      title: "Quinceañera Traditions and the Order of the Day",
      description:
        "What happens at a quinceañera and in what order: Mass, grand entrance, coronation, changing of the shoes, last doll, vals and surprise dance explained.",
      answer:
        "A traditional quinceañera starts with a Mass of thanksgiving, followed by a party. The usual order is the grand entrance, the coronation, the changing of the shoes, the last doll, the father-daughter dance, the vals with her court, a toast, dinner, the surprise dance and open dancing. Families change the order freely.",
      topic: "traditions",
      eventType: "quinceanera",
      blocks: [
        { type: "heading", text: "The Mass" },
        {
          type: "paragraph",
          text: "She arrives with her parents, her padrinos and her court. During the Mass she gives thanks for her fifteen years, and the medal, the Bible and the rosary are blessed. Some quinceañeras leave a bouquet for the Virgin Mary at the end.",
        },
        { type: "heading", text: "The party, moment by moment" },
        {
          type: "table",
          headers: ["Moment", "What happens", "What you need"],
          rows: [
            ["Grand entrance", "The court is announced in pairs, and she comes in last.", "Names in order for the DJ"],
            ["Coronation", "Her mother or madrina places the tiara.", "Tiara, cushion"],
            ["Changing of the shoes", "Her father, or whoever raised her, changes her flats for heels.", "Heels, flats, a chair, a cushion"],
            ["Last doll", "She receives her last doll, or gives it to a younger girl.", "The doll"],
            ["Father-daughter dance", "The first dance in heels.", "One song"],
            ["Vals", "She dances with her chambelanes and the court.", "Rehearsed music"],
            ["Toast", "Parents or padrinos say a few words.", "Glasses, a short speech"],
            ["Surprise dance", "A modern choreography, often in a second outfit.", "Outfit change, music"],
          ],
        },
        { type: "heading", text: "What each tradition means" },
        {
          type: "paragraph",
          text: "Together, these moments tell one story: the girl who arrives leaves as a young woman. The flats and the doll stand for childhood. The heels and the crown stand for what comes next, and the vals presents her to her community.",
        },
        { type: "heading", text: "How to make it hers" },
        {
          type: "list",
          items: [
            "Ask whoever has been there for her to take the father's part. A mother, grandfather, uncle or brother can change the shoes or share the dance.",
            "Give the last doll to a little cousin and tell her why.",
            "Trade the vals for a song that means something in your family.",
            "Skip what doesn't feel right. Three moments done well are better than eight in a rush.",
          ],
        },
        {
          type: "note",
          text: "Do all the traditions one after another before dinner, and have the DJ explain each one in both languages. Guests stay engaged, and the kitchen knows when to serve.",
        },
        {
          type: "products",
          sponsorshipKeys: ["tiara", "ultima_muneca", "zapatos", "cojines"],
        },
      ],
      faqs: [
        {
          q: "What is the last doll?",
          a: "The última muñeca is the last doll of her childhood, often dressed like her. She may dance with it, keep it, or pass it to a younger girl.",
        },
        {
          q: "How long does the ceremony at the party take?",
          a: "It depends on how many traditions you include. Time it at the rehearsal, with the music, and share the schedule with the hall and the DJ.",
        },
        {
          q: "Is a quinceañera only for Mexican families?",
          a: "No. Families from many Latin American and Caribbean countries celebrate turning fifteen, each with its own customs.",
        },
      ],
      related: ["quince-court", "quince-padrinos", "plan-quince"],
    },
  },
  {
    locale: "es",
    slug: "tradiciones-de-quinceanera-orden",
    translationKey: "quince-traditions",
    article: {
      title: "Tradiciones de quinceañera y el orden del programa",
      description:
        "Qué pasa en una quinceañera y en qué orden: misa, entrada, coronación, cambio de zapatillas, última muñeca, vals y baile sorpresa, con su significado.",
      answer:
        "Una quinceañera tradicional empieza con una misa de acción de gracias y sigue con la fiesta. El orden más común es la entrada, la coronación, el cambio de zapatillas, la última muñeca, el baile con el papá, el vals con la corte, el brindis, la cena, el baile sorpresa y el baile para todos. Cada familia lo acomoda a su gusto.",
      topic: "traditions",
      eventType: "quinceanera",
      blocks: [
        { type: "heading", text: "La misa" },
        {
          type: "paragraph",
          text: "Ella llega con sus papás, sus padrinos y su corte. Durante la misa da gracias por sus quince años y se bendicen la medalla, la Biblia y el rosario. Algunas quinceañeras dejan al final un ramo para la Virgen.",
        },
        { type: "heading", text: "La fiesta, momento a momento" },
        {
          type: "table",
          headers: ["Momento", "Qué pasa", "Qué se necesita"],
          rows: [
            ["Entrada", "Se anuncia a la corte por parejas y ella entra al final.", "Los nombres en orden para el DJ"],
            ["Coronación", "Su mamá o su madrina le pone la tiara.", "Tiara, cojín"],
            ["Cambio de zapatillas", "Su papá, o quien la crió, le cambia los zapatos bajos por tacones.", "Tacones, zapatos bajos, silla, cojín"],
            ["Última muñeca", "Recibe su última muñeca o se la da a una niña más chica.", "La muñeca"],
            ["Baile con el papá", "El primer baile en tacones.", "Una canción"],
            ["Vals", "Baila con sus chambelanes y la corte.", "Música ensayada"],
            ["Brindis", "Los papás o los padrinos dicen unas palabras.", "Copas, un discurso corto"],
            ["Baile sorpresa", "Una coreografía moderna, muchas veces con otro vestuario.", "Cambio de ropa, música"],
          ],
        },
        { type: "heading", text: "Qué significa cada tradición" },
        {
          type: "paragraph",
          text: "Juntos, estos momentos cuentan una historia: llega una niña y sale una señorita. Los zapatos bajos y la muñeca son la niñez. Los tacones y la corona son lo que viene, y el vals la presenta ante su comunidad.",
        },
        { type: "heading", text: "Cómo hacerlo suyo" },
        {
          type: "list",
          items: [
            "Que tome el lugar del papá quien ha estado con ella. La mamá, el abuelo, un tío o un hermano pueden cambiarle las zapatillas o bailar con ella.",
            "Que le dé la última muñeca a una primita y le diga por qué.",
            "Cambien el vals por una canción que signifique algo para la familia.",
            "Quiten lo que no les nazca. Tres momentos bien hechos valen más que ocho a las carreras.",
          ],
        },
        {
          type: "note",
          text: "Hagan todas las tradiciones seguidas, antes de la cena, y pidan al DJ que explique cada una en los dos idiomas. Así los invitados no se pierden y la cocina sabe cuándo servir.",
        },
        {
          type: "products",
          sponsorshipKeys: ["tiara", "ultima_muneca", "zapatos", "cojines"],
        },
      ],
      faqs: [
        {
          q: "¿Qué es la última muñeca?",
          a: "Es la última muñeca de su niñez, muchas veces vestida como ella. Puede bailar con ella, guardarla o dársela a una niña más chica.",
        },
        {
          q: "¿Cuánto duran las tradiciones en la fiesta?",
          a: "Depende de cuántas incluyan. Tómenles el tiempo en el ensayo, con la música, y compartan el horario con el salón y el DJ.",
        },
        {
          q: "¿La quinceañera es solo mexicana?",
          a: "No. Familias de muchos países de América Latina y el Caribe celebran los quince, cada una con sus costumbres.",
        },
      ],
      related: ["quince-court", "quince-padrinos", "plan-quince"],
    },
  },
  {
    locale: "en",
    slug: "quinceanera-budget",
    translationKey: "quince-budget",
    article: {
      title: "How to Make a Quinceañera Budget That Counts Your Padrinos",
      description:
        "Build a quinceañera budget step by step: list real costs, count what padrinos cover, plan deposits and due dates, and cut without losing what matters.",
      answer:
        "List every cost at its full price, get written quotes for the hall, food, music and photos first, and subtract only what padrinos have already agreed to pay. Keep a small reserve for surprises, and write down each deposit and due date so no payment catches you off guard.",
      topic: "budget",
      eventType: "quinceanera",
      blocks: [
        { type: "heading", text: "1. Start from what you have" },
        {
          type: "paragraph",
          text: "Write down three numbers: what you've saved, what you can save each month until the event, and what you'd rather not touch. The first two, added up, are your budget. Don't include padrinos yet.",
        },
        { type: "heading", text: "2. Give each cost a place" },
        { type: "tool", tool: "budget-calculator" },
        {
          type: "paragraph",
          text: "The hall and the food usually take the biggest part, so get those quotes first. Everything else fits around them.",
        },
        { type: "heading", text: "3. Ask vendors the right questions" },
        {
          type: "list",
          items: [
            "What is the total, with tax, service and delivery?",
            "How many hours are included, and what does each extra hour cost?",
            "How much is the deposit, and is it refundable?",
            "When is the rest due?",
            "What happens if we change the date or the number of guests?",
          ],
        },
        { type: "heading", text: "4. Count padrinos the safe way" },
        {
          type: "paragraph",
          text: "Keep the full price of each item in your budget and note who is covering it. Take it off your side only after they say yes. If a padrino is paying a vendor directly, ask for a copy of the receipt so nobody pays twice.",
        },
        { type: "heading", text: "5. Write down the dates" },
        {
          type: "paragraph",
          text: "Final payments tend to fall in the last month, all at once. List every due date now and spread out what you can. Many vendors accept monthly payments if you ask when you book.",
        },
        { type: "heading", text: "6. Where to save" },
        {
          type: "table",
          headers: ["Instead of", "Consider"],
          rows: [
            ["A Saturday night", "A Friday, a Sunday or an afternoon"],
            ["One huge guest list", "Dinner for fewer people and an open dance later"],
            ["A tall cake for everyone", "A small display cake and sheet cake from the kitchen"],
            ["Fresh flowers on every table", "Flowers on half the tables and candles on the others"],
            ["Printed favors", "One small thing people will use or eat"],
          ],
        },
        {
          type: "note",
          text: "Protect what she'll remember: the photos, the music and the dress. Those are hard to fix afterward.",
        },
      ],
      faqs: [
        {
          q: "How much does a quinceañera cost?",
          a: "It depends on your city, the number of guests and the day of the week, so any single number can mislead you. Get two or three local quotes for the hall and the food, and you'll know your real range within a week.",
        },
        {
          q: "How much should I keep in reserve?",
          a: "Set aside whatever you could comfortably use for overtime, extra guests or a last-minute alteration. If you don't need it, it's a nice start for her savings.",
        },
      ],
      related: ["quince-padrinos", "plan-quince"],
    },
  },
  {
    locale: "es",
    slug: "presupuesto-de-quinceanera",
    translationKey: "quince-budget",
    article: {
      title: "Cómo hacer un presupuesto de quinceañera contando a los padrinos",
      description:
        "Haz el presupuesto de una quinceañera paso a paso: gastos reales, lo que cubren los padrinos, anticipos y fechas, y dónde ahorrar sin perder lo importante.",
      answer:
        "Anota cada gasto con su precio completo, pide primero cotizaciones por escrito del salón, la comida, la música y las fotos, y resta solo lo que los padrinos ya aceptaron pagar. Guarda una pequeña reserva para imprevistos y apunta cada anticipo y cada fecha de pago para que ninguno te tome por sorpresa.",
      topic: "budget",
      eventType: "quinceanera",
      blocks: [
        { type: "heading", text: "1. Empieza con lo que tienes" },
        {
          type: "paragraph",
          text: "Escribe tres números: lo que ya ahorraron, lo que pueden ahorrar cada mes hasta el evento y lo que prefieren no tocar. La suma de los dos primeros es tu presupuesto. Todavía no cuentes a los padrinos.",
        },
        { type: "heading", text: "2. Dale su lugar a cada gasto" },
        { type: "tool", tool: "budget-calculator" },
        {
          type: "paragraph",
          text: "El salón y la comida suelen llevarse la parte más grande, así que pide esas cotizaciones primero. Lo demás se acomoda alrededor.",
        },
        { type: "heading", text: "3. Haz las preguntas correctas" },
        {
          type: "list",
          items: [
            "¿Cuánto es en total, con impuestos, servicio y entrega?",
            "¿Cuántas horas incluye y cuánto cuesta cada hora extra?",
            "¿De cuánto es el anticipo y es reembolsable?",
            "¿Cuándo se paga lo demás?",
            "¿Qué pasa si cambiamos la fecha o el número de invitados?",
          ],
        },
        { type: "heading", text: "4. Cuenta a los padrinos con cuidado" },
        {
          type: "paragraph",
          text: "Deja en tu presupuesto el precio completo de cada cosa y anota quién la cubre. Réstala de tu parte solo cuando te digan que sí. Si un padrino le paga directo al proveedor, pide copia del recibo para que nadie pague dos veces.",
        },
        { type: "heading", text: "5. Apunta las fechas" },
        {
          type: "paragraph",
          text: "Los pagos finales suelen juntarse en el último mes. Haz la lista de fechas desde ahora y reparte lo que puedas. Muchos proveedores aceptan pagos mensuales si lo pides al apartar.",
        },
        { type: "heading", text: "6. Dónde ahorrar" },
        {
          type: "table",
          headers: ["En vez de", "Piensa en"],
          rows: [
            ["Un sábado en la noche", "Un viernes, un domingo o una tarde"],
            ["Una lista enorme de invitados", "Cena para menos personas y baile abierto después"],
            ["Un pastel muy alto para todos", "Un pastel chico para lucir y otro sencillo desde la cocina"],
            ["Flores naturales en cada mesa", "Flores en la mitad de las mesas y velas en las demás"],
            ["Recuerdos impresos", "Un detalle que la gente use o se coma"],
          ],
        },
        {
          type: "note",
          text: "Cuida lo que ella va a recordar: las fotos, la música y el vestido. Eso es difícil de arreglar después.",
        },
      ],
      faqs: [
        {
          q: "¿Cuánto cuesta una quinceañera?",
          a: "Depende de tu ciudad, del número de invitados y del día de la semana, así que un solo número te puede engañar. Pide dos o tres cotizaciones locales del salón y la comida, y en una semana sabrás tu rango real.",
        },
        {
          q: "¿Cuánto guardo para imprevistos?",
          a: "Aparta lo que podrías usar con tranquilidad en horas extra, invitados de más o un arreglo de último momento. Si no lo necesitas, es un buen comienzo para sus ahorros.",
        },
      ],
      related: ["quince-padrinos", "plan-quince"],
    },
  },
  {
    locale: "en",
    slug: "quinceanera-court-damas-chambelanes",
    translationKey: "quince-court",
    article: {
      title: "Quinceañera Court: Damas, Chambelanes and Who Does What",
      description:
        "How a quinceañera court works: damas, chambelanes and the chambelán de honor, how many to have, who pays for clothes, and how to run rehearsals.",
      answer:
        "The court, or corte de honor, is the group of friends and relatives who accompany the quinceañera. Damas are the girls, chambelanes are the boys, and the chambelán de honor is her main partner. Traditionally there are up to fourteen pairs, one for each year before fifteen, but many families choose a smaller group.",
      topic: "traditions",
      eventType: "quinceanera",
      blocks: [
        { type: "heading", text: "Who's who" },
        {
          type: "table",
          headers: ["Role", "What they do"],
          rows: [
            ["Chambelán de honor", "Her main partner for the entrance and the vals. Can be a friend, cousin or brother."],
            ["Chambelanes", "Enter with the court, dance the vals and often the surprise dance."],
            ["Damas", "Enter with the court, dance the vals and help her through the day."],
            ["Little ones", "Younger cousins who carry the tiara, the shoes or the doll."],
          ],
        },
        { type: "heading", text: "How many to have" },
        {
          type: "paragraph",
          text: "There's no rule you have to follow. A full court looks impressive but means more clothes, more transport and more schedules to match. Popular choices are only chambelanes, only damas, four to seven pairs, or no court at all.",
        },
        { type: "heading", text: "What to settle at the beginning" },
        {
          type: "list",
          items: [
            "**Who pays for what.** Say it when you invite them: clothes, shoes, hair and makeup.",
            "**Rehearsal days.** Agree on them with the parents, not only with the kids.",
            "**Rides.** Decide who takes them to rehearsals, the church and home after the party.",
            "**Phones and photos.** Ask the parents before you post pictures or names. Most of the court are minors.",
          ],
        },
        { type: "heading", text: "Rehearsals that work" },
        {
          type: "list",
          ordered: true,
          items: [
            "Start about six months before, once a week.",
            "Learn the vals first and the surprise dance after.",
            "Record a video from the front so everyone can practice at home.",
            "In the last month, rehearse in the real shoes and, if you can, in the hall.",
            "Teach one extra person each part, in case someone gets sick.",
          ],
        },
        {
          type: "note",
          text: "Feed them. Pizza after rehearsal does more for attendance than any reminder.",
        },
        { type: "heading", text: "Inviting them" },
        {
          type: "copy",
          text: "Hi! I'd love for you to be in my court for my quinceañera on October 16. Rehearsals are Sundays at 4, starting in April. My family covers the dress, and you'd bring your own shoes. Can you ask your parents and tell me by Friday?",
        },
      ],
      faqs: [
        {
          q: "Do I need a chambelán de honor?",
          a: "No. Some quinceañeras enter with their father, their brothers or alone. He also doesn't have to be a boyfriend.",
        },
        {
          q: "Why fourteen?",
          a: "Fourteen pairs, plus the quinceañera and her partner, make fifteen: one for each year of her life.",
        },
        {
          q: "Who pays for the court's clothes?",
          a: "It varies. Some families pay for everything, some split it, and others ask each member to buy or rent their own. What matters is saying so before they accept.",
        },
      ],
      related: ["quince-traditions", "plan-quince", "quince-padrinos"],
    },
  },
  {
    locale: "es",
    slug: "corte-de-honor-damas-chambelanes",
    translationKey: "quince-court",
    article: {
      title: "Corte de honor: damas, chambelanes y qué hace cada quien",
      description:
        "Cómo funciona la corte de una quinceañera: damas, chambelanes y chambelán de honor, cuántos tener, quién paga la ropa y cómo organizar los ensayos.",
      answer:
        "La corte de honor es el grupo de amigos y familiares que acompaña a la quinceañera. Las damas son las muchachas, los chambelanes son los muchachos y el chambelán de honor es su pareja principal. Por tradición son hasta catorce parejas, una por cada año antes de los quince, pero muchas familias eligen un grupo más chico.",
      topic: "traditions",
      eventType: "quinceanera",
      blocks: [
        { type: "heading", text: "Quién es quién" },
        {
          type: "table",
          headers: ["Papel", "Qué hace"],
          rows: [
            ["Chambelán de honor", "Su pareja en la entrada y en el vals. Puede ser un amigo, un primo o un hermano."],
            ["Chambelanes", "Entran con la corte, bailan el vals y muchas veces el baile sorpresa."],
            ["Damas", "Entran con la corte, bailan el vals y la ayudan durante el día."],
            ["Los más chiquitos", "Primitos que llevan la tiara, las zapatillas o la muñeca."],
          ],
        },
        { type: "heading", text: "Cuántos tener" },
        {
          type: "paragraph",
          text: "No hay una regla que tengan que seguir. Una corte completa luce mucho, pero son más trajes, más transporte y más horarios que acomodar. Lo más común es tener solo chambelanes, solo damas, de cuatro a siete parejas, o ninguna corte.",
        },
        { type: "heading", text: "Lo que hay que aclarar desde el principio" },
        {
          type: "list",
          items: [
            "**Quién paga qué.** Díganlo al invitarlos: ropa, zapatos, peinado y maquillaje.",
            "**Días de ensayo.** Acuérdenlos con los papás, no solo con los muchachos.",
            "**Transporte.** Decidan quién los lleva a los ensayos, a la iglesia y a casa después de la fiesta.",
            "**Teléfonos y fotos.** Pidan permiso a los papás antes de publicar fotos o nombres. Casi todos son menores de edad.",
          ],
        },
        { type: "heading", text: "Ensayos que sí funcionan" },
        {
          type: "list",
          ordered: true,
          items: [
            "Empiecen unos seis meses antes, una vez por semana.",
            "Primero el vals y después el baile sorpresa.",
            "Graben un video de frente para que todos practiquen en casa.",
            "El último mes, ensayen con los zapatos reales y, si se puede, en el salón.",
            "Enséñenle cada parte a una persona extra, por si alguien se enferma.",
          ],
        },
        {
          type: "note",
          text: "Denles de comer. Una pizza después del ensayo ayuda más que cualquier recordatorio.",
        },
        { type: "heading", text: "Para invitarlos" },
        {
          type: "copy",
          text: "¡Hola! Me encantaría que estuvieras en mi corte para mis quince, el 16 de octubre. Los ensayos son los domingos a las 4, desde abril. Mi familia pone el vestido y tú llevarías tus zapatos. ¿Les preguntas a tus papás y me dices antes del viernes?",
        },
      ],
      faqs: [
        {
          q: "¿Es obligatorio tener chambelán de honor?",
          a: "No. Hay quinceañeras que entran con su papá, con sus hermanos o solas. Tampoco tiene que ser su novio.",
        },
        {
          q: "¿Por qué catorce?",
          a: "Catorce parejas, más la quinceañera y la suya, suman quince: una por cada año de su vida.",
        },
        {
          q: "¿Quién paga la ropa de la corte?",
          a: "Varía. Hay familias que pagan todo, otras lo reparten y otras piden que cada quien compre o rente lo suyo. Lo importante es decirlo antes de que acepten.",
        },
      ],
      related: ["quince-traditions", "plan-quince", "quince-padrinos"],
    },
  },
];
