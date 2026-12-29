import type { ArticleSubmission } from "@/lib/articles/schema";

/** Guides about padrinos. Customs only: no prices or statistics we can't source. */
export const padrinoGuides: ArticleSubmission[] = [
  {
    locale: "en",
    slug: "quinceanera-padrinos-list",
    translationKey: "quince-padrinos",
    article: {
      title: "Quinceañera Padrinos: What Each One Sponsors and How to Ask",
      description:
        "A clear list of quinceañera padrinos and madrinas, what each one traditionally sponsors, how to choose them, and how to ask without awkwardness.",
      answer:
        "Quinceañera padrinos and madrinas are relatives or close friends who each sponsor part of the celebration, such as the dress, tiara, last doll, cake, music or hall. There's no required number: some families have one couple as padrinos de honor, and others name a padrino for every item.",
      topic: "padrinos",
      eventType: "quinceanera",
      blocks: [
        { type: "heading", text: "The padrino list, item by item" },
        {
          type: "paragraph",
          text: "Think of the list in three groups: what she wears, what the ceremony needs, and what the party needs. Every family picks its own mix.",
        },
        {
          type: "table",
          headers: ["Padrino or madrina of", "What they sponsor"],
          rows: [
            ["Dress (vestido)", "The gown. Often shared by two or more padrinos."],
            ["Tiara or corona", "The crown placed on her head during the coronation."],
            ["Shoes (zapatillas)", "Her first heels, for the changing of the shoes."],
            ["Last doll (última muñeca)", "The doll that stands for the end of childhood."],
            ["Medal (medalla)", "A religious medal, blessed at Mass."],
            ["Bible and rosary", "What she carries during the Mass."],
            ["Ring (anillo)", "A sign of her commitment to her faith and family."],
            ["Cushions (cojines)", "The kneeling pillow, and those for the tiara and shoes."],
            ["Bouquet (ramo)", "Her flowers, and sometimes a second bouquet for the Virgin Mary."],
            ["Cake (pastel)", "The cake, sometimes with the dessert table."],
            ["Music (música)", "The DJ, banda or mariachi."],
            ["Hall (salón)", "The venue, or a share of it."],
            ["Photo and video", "The photo session, the day itself, or the video."],
            ["Toast (brindis)", "The glasses and the drinks for the toast."],
          ],
        },
        { type: "tool", tool: "padrino-list" },
        { type: "heading", text: "Padrinos de honor are different" },
        {
          type: "paragraph",
          text: "The padrinos de honor are the main couple. They're often her baptism godparents or a married couple the family looks up to. They usually sit with her at Mass and are named first in the program. They may give something large, or simply give their time and advice.",
        },
        { type: "heading", text: "How to choose who sponsors what" },
        {
          type: "list",
          items: [
            "**Start with the people, not the prices.** Write down who is truly close to her, then think about what fits each one.",
            "**Match the item to the person.** An aunt who loves fashion may want the tiara. A cousin who DJs may prefer to play instead of pay.",
            "**Offer a range.** Include small items, like the guest book or the cushions, so nobody has to say no because of money.",
            "**Let people share.** Two or three padrinos can split the dress or the hall.",
          ],
        },
        { type: "heading", text: "How to ask" },
        {
          type: "paragraph",
          text: "Ask in person or by phone if you can, and do it early. Say why you thought of them, what you'd like them to sponsor and about how much it costs. Then give them room to choose something else. We have [messages you can copy](/guides/how-to-ask-padrinos).",
        },
        {
          type: "note",
          text: "Agree on who buys the item. Some padrinos give the money and the family buys it; others want to choose it themselves. Settling this early avoids two tiaras and no shoes.",
        },
        { type: "heading", text: "How to thank and name them" },
        {
          type: "paragraph",
          text: "Name them on the invitation or in the program, introduce them during the party, and send a handwritten thank-you afterward. Many families also give each padrino a small keepsake and a photo with the quinceañera.",
        },
        {
          type: "products",
          sponsorshipKeys: ["tiara", "ultima_muneca", "zapatos", "cojines", "medalla", "biblia"],
        },
      ],
      faqs: [
        {
          q: "Do padrinos have to pay for the whole item?",
          a: "No. They can cover part of it, share it with someone else, or help another way, such as lending a car or taking the photos. Agree on it when you ask.",
        },
        {
          q: "Can a padrino be a single person?",
          a: "Yes. A padrino or madrina can be one person, a couple, or a group such as cousins or coworkers.",
        },
        {
          q: "What if a padrino can't do it in the end?",
          a: "It happens. Keep a small reserve in your budget, check in about two months ahead, and have someone in mind who offered to help.",
        },
      ],
      related: ["ask-padrinos", "quince-budget", "quince-traditions"],
    },
  },
  {
    locale: "es",
    slug: "padrinos-de-quinceanera-lista",
    translationKey: "quince-padrinos",
    article: {
      title: "Padrinos de quinceañera: lista completa y qué apadrina cada quien",
      description:
        "Lista de padrinos y madrinas de quinceañera: qué regala cada quien por tradición, cómo elegirlos y cómo pedírselos sin que nadie se sienta comprometido.",
      answer:
        "Los padrinos y madrinas de quinceañera son familiares o amigos cercanos que apadrinan una parte de la fiesta, como el vestido, la tiara, la última muñeca, el pastel, la música o el salón. No hay un número obligatorio: hay familias con una sola pareja de padrinos de honor y otras con un padrino para cada cosa.",
      topic: "padrinos",
      eventType: "quinceanera",
      blocks: [
        { type: "heading", text: "La lista de padrinos, uno por uno" },
        {
          type: "paragraph",
          text: "Piensa la lista en tres grupos: lo que ella se pone, lo que pide la ceremonia y lo que necesita la fiesta. Cada familia arma su propia combinación.",
        },
        {
          type: "table",
          headers: ["Padrino o madrina de", "Qué apadrina"],
          rows: [
            ["Vestido", "El vestido de gala. Muchas veces lo comparten dos o más padrinos."],
            ["Tiara o corona", "La corona que se le pone en la coronación."],
            ["Zapatillas", "Sus primeros tacones, para el cambio de zapatillas."],
            ["Última muñeca", "La muñeca que representa el final de la niñez."],
            ["Medalla", "Una medalla religiosa que se bendice en la misa."],
            ["Biblia y rosario", "Lo que lleva en las manos durante la misa."],
            ["Anillo", "Señal de su compromiso con su fe y su familia."],
            ["Cojines", "El cojín para hincarse y los de la tiara y las zapatillas."],
            ["Ramo", "Sus flores y, a veces, otro ramo para la Virgen."],
            ["Pastel", "El pastel, a veces con la mesa de postres."],
            ["Música", "El DJ, la banda o el mariachi."],
            ["Salón", "El lugar de la fiesta, completo o una parte."],
            ["Foto y video", "La sesión, el día del evento o el video."],
            ["Brindis", "Las copas y la bebida para brindar."],
          ],
        },
        { type: "tool", tool: "padrino-list" },
        { type: "heading", text: "Los padrinos de honor son otra cosa" },
        {
          type: "paragraph",
          text: "Los padrinos de honor son la pareja principal. Muchas veces son sus padrinos de bautizo o un matrimonio que la familia admira. Casi siempre se sientan con ella en la misa y se les nombra primero. Pueden dar algo grande o simplemente dar su tiempo y sus consejos.",
        },
        { type: "heading", text: "Cómo elegir quién apadrina qué" },
        {
          type: "list",
          items: [
            "**Empieza por las personas, no por los precios.** Anota quién es de verdad cercano a ella y luego piensa qué le queda a cada quien.",
            "**Que el regalo vaya con la persona.** A la tía que ama la moda le puede encantar la tiara. El primo que es DJ quizá prefiera tocar en vez de pagar.",
            "**Ofrece de todo.** Pon cosas pequeñas, como el libro de firmas o los cojines, para que nadie diga que no por dinero.",
            "**Deja que compartan.** Entre dos o tres padrinos pueden dar el vestido o el salón.",
          ],
        },
        { type: "heading", text: "Cómo pedírselo" },
        {
          type: "paragraph",
          text: "Si puedes, pídeselo en persona o por teléfono, y con tiempo. Dile por qué pensaste en esa persona, qué te gustaría que apadrinara y más o menos cuánto cuesta. Luego dale espacio para elegir otra cosa. Aquí tienes [mensajes listos para copiar](/guides/como-pedir-padrinos).",
        },
        {
          type: "note",
          text: "Pónganse de acuerdo en quién lo compra. Hay padrinos que dan el dinero y la familia compra; otros quieren elegirlo ellos. Hablarlo pronto evita tener dos tiaras y ningún zapato.",
        },
        { type: "heading", text: "Cómo nombrarlos y darles las gracias" },
        {
          type: "paragraph",
          text: "Ponlos en la invitación o en el programa, preséntalos durante la fiesta y mándales después una nota escrita a mano. Muchas familias también le dan a cada padrino un recuerdo y una foto con la quinceañera.",
        },
        {
          type: "products",
          sponsorshipKeys: ["tiara", "ultima_muneca", "zapatos", "cojines", "medalla", "biblia"],
        },
      ],
      faqs: [
        {
          q: "¿El padrino tiene que pagar todo?",
          a: "No. Puede cubrir una parte, compartirlo con alguien más o ayudar de otra forma, como prestar un carro o tomar las fotos. Quede claro desde que se lo pides.",
        },
        {
          q: "¿Puede ser padrino una sola persona?",
          a: "Sí. Puede ser una persona, una pareja o un grupo, como los primos o los compañeros de trabajo.",
        },
        {
          q: "¿Y si al final un padrino no puede?",
          a: "Pasa. Guarda una pequeña reserva en tu presupuesto, confirma unos dos meses antes y ten en mente a alguien que haya ofrecido ayudar.",
        },
      ],
      related: ["ask-padrinos", "quince-budget", "quince-traditions"],
    },
  },
  {
    locale: "en",
    slug: "how-to-ask-padrinos",
    translationKey: "ask-padrinos",
    article: {
      title: "How to Ask Someone to Be a Padrino: Messages You Can Copy",
      description:
        "Short, warm messages to ask padrinos and madrinas for a quinceañera or wedding, in English, plus what to say if they can't and how to thank them.",
      answer:
        "Ask early, name the exact item and its approximate cost, say why you thought of them, and make it easy to say no or choose something smaller. A call or visit is best; a WhatsApp message works well for family who live far away.",
      topic: "padrinos",
      eventType: "both",
      blocks: [
        { type: "heading", text: "What every message needs" },
        {
          type: "list",
          items: [
            "Why you thought of them.",
            "The item or part of the event.",
            "About how much it costs, so they aren't guessing.",
            "The date of the event and when you need an answer.",
            "An easy way out.",
          ],
        },
        { type: "heading", text: "Messages to copy" },
        {
          type: "copy",
          label: "For an aunt or uncle, quinceañera",
          text: "Hi Tía! Sofía's quinceañera is on October 16, and we'd love for you to be her madrina de tiara. You've been there for her since she was little. It would be around $___. If something else suits you better, or this isn't a good year, please tell me. Having you with us is what matters.",
        },
        {
          type: "copy",
          label: "For a couple, wedding",
          text: "Hi! We're getting married on June 5 and would be honored if you were our padrinos de lazo. Your marriage is one we look up to. The lazo is around $___, and you can choose it or we can. Take your time, and tell us by March so we can plan.",
        },
        {
          type: "copy",
          label: "To share a big item",
          text: "Hi! A few of us are going in together on the hall for Sofía's quinceañera. Would you like to join as one of the padrinos de salón? Any amount helps, and it's completely fine if you can't.",
        },
        {
          type: "copy",
          label: "To send your whole list",
          text: "Hi family! Many of you asked how you can help. Here's our padrino list. You can see what's still open and choose what you like: [your link]",
        },
        {
          type: "note",
          text: "When you send a list to a group, use one that updates by itself, so two people don't pick the same item. [Our padrino list](/tools/padrino-list) does that once you save it to a free account.",
        },
        { type: "heading", text: "If they say no" },
        {
          type: "copy",
          text: "Thank you for telling me! Please don't worry about it at all. We just want you there with us.",
        },
        { type: "heading", text: "Checking in without pressure" },
        {
          type: "copy",
          text: "Hi! We're putting together the program and want to spell everyone's name right. You're still our padrinos of the cake, yes? If anything changed, no problem, just let me know this week.",
        },
        { type: "heading", text: "Saying thank you" },
        {
          type: "copy",
          text: "Dear Tía Rosa, thank you for being my madrina de tiara. I'll remember the moment you placed it on my head for the rest of my life. With love, Sofía",
        },
      ],
      faqs: [
        {
          q: "When should I ask padrinos?",
          a: "Six months to a year ahead. That gives them time to save and gives you time to adjust the budget if someone can't.",
        },
        {
          q: "Is it rude to mention the price?",
          a: "No. Most people prefer to know before they agree. Give an approximate amount and say that something smaller is welcome too.",
        },
      ],
      related: ["quince-padrinos", "invitation-wording", "lazo-arras"],
    },
  },
  {
    locale: "es",
    slug: "como-pedir-padrinos",
    translationKey: "ask-padrinos",
    article: {
      title: "Cómo pedir padrinos: mensajes listos para copiar y mandar",
      description:
        "Mensajes cortos y cariñosos para pedir padrinos de quinceañera o de boda por WhatsApp, qué contestar si no pueden y cómo darles las gracias.",
      answer:
        "Pídelo con tiempo, di exactamente qué te gustaría que apadrinaran y más o menos cuánto cuesta, explica por qué pensaste en esa persona y haz que sea fácil decir que no o elegir algo más pequeño. Lo mejor es en persona o por teléfono; para la familia que vive lejos, un WhatsApp funciona muy bien.",
      topic: "padrinos",
      eventType: "both",
      blocks: [
        { type: "heading", text: "Qué debe llevar el mensaje" },
        {
          type: "list",
          items: [
            "Por qué pensaste en esa persona.",
            "Qué parte del evento te gustaría que apadrinara.",
            "Más o menos cuánto cuesta, para que no tenga que adivinar.",
            "La fecha del evento y para cuándo necesitas saber.",
            "Una salida fácil.",
          ],
        },
        { type: "heading", text: "Mensajes para copiar" },
        {
          type: "copy",
          label: "Para una tía o un tío, quinceañera",
          text: "¡Hola, tía! Los quince de Sofía son el 16 de octubre y nos encantaría que fueras su madrina de tiara. Has estado con ella desde chiquita. Sería alrededor de $___. Si te acomoda mejor otra cosa, o si este año no se puede, dime con confianza. Lo importante es que estés con nosotros.",
        },
        {
          type: "copy",
          label: "Para una pareja, boda",
          text: "¡Hola! Nos casamos el 5 de junio y sería un honor que fueran nuestros padrinos de lazo. Su matrimonio es un ejemplo para nosotros. El lazo cuesta alrededor de $___ y lo pueden elegir ustedes o nosotros. Piénsenlo con calma y nos dicen antes de marzo para organizarnos.",
        },
        {
          type: "copy",
          label: "Para compartir algo grande",
          text: "¡Hola! Entre varios estamos apadrinando el salón para los quince de Sofía. ¿Te gustaría entrarle como padrino de salón? Cualquier cantidad ayuda, y si no puedes no pasa nada.",
        },
        {
          type: "copy",
          label: "Para mandar toda la lista",
          text: "¡Hola, familia! Varios nos preguntaron cómo podían ayudar. Aquí está nuestra lista de padrinos. Pueden ver qué falta y elegir lo que gusten: [tu enlace]",
        },
        {
          type: "note",
          text: "Si mandas la lista a un grupo, usa una que se actualice sola, para que dos personas no elijan lo mismo. [Nuestra lista de padrinos](/tools/padrino-list) lo hace cuando la guardas en una cuenta gratis.",
        },
        { type: "heading", text: "Si te dicen que no" },
        {
          type: "copy",
          text: "¡Gracias por decirme! No te preocupes para nada. Lo que queremos es que estés con nosotros ese día.",
        },
        { type: "heading", text: "Para confirmar sin presionar" },
        {
          type: "copy",
          text: "¡Hola! Estamos haciendo el programa y queremos escribir bien todos los nombres. Siguen siendo nuestros padrinos de pastel, ¿verdad? Si algo cambió no hay problema, nomás avísenme esta semana.",
        },
        { type: "heading", text: "Para dar las gracias" },
        {
          type: "copy",
          text: "Querida tía Rosa: gracias por ser mi madrina de tiara. Voy a recordar toda la vida el momento en que me la pusiste. Con cariño, Sofía",
        },
      ],
      faqs: [
        {
          q: "¿Con cuánto tiempo se piden los padrinos?",
          a: "Entre seis meses y un año antes. Así ellos pueden ahorrar y tú puedes ajustar el presupuesto si alguien no puede.",
        },
        {
          q: "¿Es de mala educación decir el precio?",
          a: "No. Casi todos prefieren saberlo antes de aceptar. Da una cantidad aproximada y aclara que algo más pequeño también es bienvenido.",
        },
      ],
      related: ["quince-padrinos", "invitation-wording", "lazo-arras"],
    },
  },
  {
    locale: "en",
    slug: "lazo-and-arras-wedding",
    translationKey: "lazo-arras",
    article: {
      title: "Lazo and Arras: What They Mean and Who Gives Them",
      description:
        "What the wedding lazo and arras mean, when they happen in the ceremony, which padrinos bring them, and how to include them outside a Catholic Mass.",
      answer:
        "The arras are thirteen coins the couple exchange as a promise to share everything they have. The lazo is a cord or double rosary placed around both of them as a sign of their union. Padrinos de arras and padrinos de lazo usually sponsor these pieces and bring them to the altar.",
      topic: "traditions",
      eventType: "wedding",
      blocks: [
        { type: "heading", text: "The arras" },
        {
          type: "paragraph",
          text: "Arras are thirteen coins, usually kept in a small box or pouch. One common reading is that they stand for Christ and the twelve apostles; another is a month of plenty for each month of the year, and one to share. In the past the groom gave them to the bride. Today many couples pour them into each other's hands.",
        },
        { type: "heading", text: "The lazo" },
        {
          type: "paragraph",
          text: "The lazo is a long loop, often a double rosary, a cord or a string of flowers. The padrinos place it over the couple's shoulders in a figure eight while they kneel or stand together, and take it off before the end of the ceremony. Many couples keep it in their bedroom afterward.",
        },
        { type: "heading", text: "When each one happens" },
        {
          type: "list",
          ordered: true,
          items: [
            "Vows.",
            "Blessing and exchange of rings.",
            "Blessing and exchange of the arras.",
            "The lazo is placed, often before the nuptial blessing.",
            "The lazo is removed near the end of the ceremony.",
          ],
        },
        {
          type: "note",
          text: "The order changes from parish to parish. Ask your priest or officiant at your first meeting, and tell your padrinos exactly when to stand up.",
        },
        { type: "heading", text: "What the padrinos do" },
        {
          type: "paragraph",
          text: "Padrinos de arras carry the coins and hand them over when the officiant asks. Padrinos de lazo, usually a married couple, place the lazo together, one on each side. Do a quick practice at the rehearsal: a lazo tangles easily with a veil.",
        },
        { type: "heading", text: "Without a Mass" },
        {
          type: "paragraph",
          text: "You can include both in a civil or outdoor ceremony. Give your officiant one or two lines to explain them, so guests who have never seen the tradition can follow it.",
        },
        {
          type: "copy",
          label: "Words for an officiant",
          text: "These thirteen coins are a promise: what is mine is yours, in good years and in hard ones. And with this lazo, their families ask that the bond they make today hold them together, always.",
        },
        { type: "products", sponsorshipKeys: ["lazo", "arras", "cojines", "biblia"] },
      ],
      faqs: [
        {
          q: "Who buys the lazo and the arras?",
          a: "By custom, the padrinos de lazo and the padrinos de arras. The couple can also buy them, or use a set that already belongs to the family.",
        },
        {
          q: "Do we need both?",
          a: "No. Some couples have only one of them. Choose what means something to you, and confirm with your church.",
        },
        {
          q: "Do we keep them after the wedding?",
          a: "Usually yes. Many couples display the lazo and keep the arras in their box, and some lend them to siblings or pass them to their children.",
        },
      ],
      related: ["ask-padrinos", "invitation-wording"],
    },
  },
  {
    locale: "es",
    slug: "lazo-y-arras-de-boda",
    translationKey: "lazo-arras",
    article: {
      title: "Lazo y arras de boda: qué significan y quién los regala",
      description:
        "Qué significan el lazo y las arras, en qué momento de la ceremonia van, qué hacen los padrinos y cómo incluirlos si no te casas por la iglesia.",
      answer:
        "Las arras son trece monedas que los novios se entregan como promesa de compartir todo lo que tienen. El lazo es un cordón o rosario doble que se les pone a los dos como señal de su unión. Los padrinos de arras y los padrinos de lazo suelen regalar estas piezas y llevarlas al altar.",
      topic: "traditions",
      eventType: "wedding",
      blocks: [
        { type: "heading", text: "Las arras" },
        {
          type: "paragraph",
          text: "Son trece monedas, casi siempre en un cofrecito o una bolsita. Hay quienes dicen que representan a Cristo y los doce apóstoles, y quienes dicen que son abundancia para cada mes del año y una más para compartir. Antes el novio se las daba a la novia. Hoy muchas parejas se las entregan el uno al otro.",
        },
        { type: "heading", text: "El lazo" },
        {
          type: "paragraph",
          text: "Es un lazo largo: un rosario doble, un cordón o una guía de flores. Los padrinos lo ponen sobre los hombros de los novios en forma de ocho mientras están hincados o de pie, y lo quitan antes de que termine la ceremonia. Muchas parejas lo guardan después en su recámara.",
        },
        { type: "heading", text: "En qué momento va cada cosa" },
        {
          type: "list",
          ordered: true,
          items: [
            "Los votos.",
            "La bendición y entrega de los anillos.",
            "La bendición y entrega de las arras.",
            "Se coloca el lazo, muchas veces antes de la bendición nupcial.",
            "Se quita el lazo cerca del final de la ceremonia.",
          ],
        },
        {
          type: "note",
          text: "El orden cambia de una parroquia a otra. Pregúntale al padre o a quien va a oficiar desde la primera cita, y dile a tus padrinos exactamente cuándo levantarse.",
        },
        { type: "heading", text: "Qué hacen los padrinos" },
        {
          type: "paragraph",
          text: "Los padrinos de arras llevan las monedas y las entregan cuando se las piden. Los padrinos de lazo, casi siempre un matrimonio, lo colocan juntos, uno de cada lado. Practíquenlo en el ensayo: el lazo se enreda fácilmente con el velo.",
        },
        { type: "heading", text: "Si no hay misa" },
        {
          type: "paragraph",
          text: "Puedes incluir los dos en una ceremonia civil o al aire libre. Dale a quien oficia una o dos frases para explicarlos, así los invitados que no conocen la tradición la entienden.",
        },
        {
          type: "copy",
          label: "Palabras para quien oficia",
          text: "Estas trece monedas son una promesa: lo mío es tuyo, en los años buenos y en los difíciles. Y con este lazo, sus familias piden que la unión que hoy hacen los mantenga juntos siempre.",
        },
        { type: "products", sponsorshipKeys: ["lazo", "arras", "cojines", "biblia"] },
      ],
      faqs: [
        {
          q: "¿Quién compra el lazo y las arras?",
          a: "Por costumbre, los padrinos de lazo y los padrinos de arras. También los pueden comprar los novios o usar unos que ya sean de la familia.",
        },
        {
          q: "¿Tenemos que usar los dos?",
          a: "No. Hay parejas que solo usan uno. Elijan lo que tenga sentido para ustedes y confírmenlo con su iglesia.",
        },
        {
          q: "¿Se guardan después de la boda?",
          a: "Casi siempre sí. Muchas parejas ponen el lazo a la vista y guardan las arras en su cofre, y hay quienes los prestan a sus hermanos o se los pasan a sus hijos.",
        },
      ],
      related: ["ask-padrinos", "invitation-wording"],
    },
  },
  {
    locale: "en",
    slug: "quinceanera-invitation-wording",
    translationKey: "invitation-wording",
    article: {
      title: "Quinceañera Invitation Wording, With and Without Padrinos",
      description:
        "Quinceañera invitation wording you can copy in English: formal, simple and bilingual, with padrinos, for Mass and reception, plus dress code lines.",
      answer:
        "A quinceañera invitation needs seven things: who is inviting, her name, that it's her quinceañera, the date and time, the church, the reception address, and how to reply. Padrinos can be listed on the invitation itself or on a separate card or website if there are many.",
      topic: "planning",
      eventType: "quinceanera",
      blocks: [
        { type: "heading", text: "Formal, from the parents" },
        {
          type: "copy",
          text: "With gratitude to God\nMr. and Mrs. Luis Hernández\ninvite you to celebrate the fifteenth birthday of their daughter\nSofía Hernández\nMass of Thanksgiving\nSaturday, October 16, at two in the afternoon\nSan Fernando Church\nReception to follow at Salón Las Rosas",
        },
        { type: "heading", text: "Simple and modern" },
        {
          type: "copy",
          text: "Sofía is turning fifteen!\nJoin us for dinner, dancing and a very big cake.\nSaturday, October 16, 6:30 PM\nSalón Las Rosas, San Antonio\nPlease reply by September 16.",
        },
        { type: "heading", text: "With padrinos" },
        {
          type: "copy",
          text: "In the company of her padrinos de honor\nJuan and Rosa Martínez\nand with the love of everyone who made this day possible",
        },
        {
          type: "paragraph",
          text: "If you have more than four or five, put the full list in the Mass program or on your event website. It's easier to read, and you can still fix a name after the invitations are printed.",
        },
        { type: "heading", text: "Bilingual" },
        {
          type: "paragraph",
          text: "Print Spanish on one side and English on the other instead of mixing them line by line. Keep the date, time and address identical on both sides.",
        },
        { type: "heading", text: "Lines people forget" },
        {
          type: "list",
          items: [
            "**Dress code:** \"Formal attire. Please leave lavender for the quinceañera.\"",
            "**How many are invited:** \"We have saved 2 seats in your honor.\"",
            "**Reply date:** about a month before, so the caterer gets a real number.",
            "**Gifts:** leave them off the main invitation. Put the registry on the website instead.",
          ],
        },
        { type: "heading", text: "When to send them" },
        {
          type: "paragraph",
          text: "Six to eight weeks ahead for local guests, and about three months for anyone who has to travel. Check every date and address with a second person before you print.",
        },
        { type: "tool", tool: "planning-timeline" },
      ],
      faqs: [
        {
          q: "Do I have to print invitations?",
          a: "No. Many families print a few for grandparents and padrinos and send everyone else a link by WhatsApp or text, which also makes replies easier to count.",
        },
        {
          q: "How do I say that children aren't invited?",
          a: "Write the names of the people who are invited on each invitation, and how many seats you saved. If someone asks, a kind and direct answer is fine.",
        },
      ],
      related: ["quince-padrinos", "plan-quince", "quince-court"],
    },
  },
  {
    locale: "es",
    slug: "texto-invitacion-quinceanera",
    translationKey: "invitation-wording",
    article: {
      title: "Texto para invitaciones de quinceañera, con y sin padrinos",
      description:
        "Textos para invitación de quinceañera listos para copiar: formales, sencillos, con padrinos, para misa y fiesta, y frases para el código de vestimenta.",
      answer:
        "Una invitación de quinceañera necesita siete cosas: quién invita, el nombre de ella, que son sus quince años, la fecha y la hora, la iglesia, la dirección de la fiesta y cómo confirmar. Los padrinos pueden ir en la misma invitación o, si son muchos, en una tarjeta aparte o en la página del evento.",
      topic: "planning",
      eventType: "quinceanera",
      blocks: [
        { type: "heading", text: "Formal, de parte de los papás" },
        {
          type: "copy",
          text: "Con la bendición de Dios\nLuis Hernández y María de Hernández\ntienen el honor de invitarle a celebrar los quince años de su hija\nSofía\nMisa de acción de gracias\nSábado 16 de octubre, dos de la tarde\nParroquia San Fernando\nRecepción en el Salón Las Rosas",
        },
        { type: "heading", text: "Sencilla y moderna" },
        {
          type: "copy",
          text: "¡Sofía cumple quince!\nAcompáñanos a cenar, bailar y comer mucho pastel.\nSábado 16 de octubre, 6:30 p.m.\nSalón Las Rosas, San Antonio\nConfirma antes del 16 de septiembre.",
        },
        { type: "heading", text: "Con padrinos" },
        {
          type: "copy",
          text: "En compañía de sus padrinos de honor\nJuan y Rosa Martínez\ny con el cariño de todos los que hicieron posible este día",
        },
        {
          type: "paragraph",
          text: "Si son más de cuatro o cinco, pon la lista completa en el programa de la misa o en la página del evento. Se lee mejor y todavía puedes corregir un nombre después de imprimir.",
        },
        { type: "heading", text: "En dos idiomas" },
        {
          type: "paragraph",
          text: "Imprime el español de un lado y el inglés del otro en vez de mezclarlos línea por línea. La fecha, la hora y la dirección deben ser idénticas en los dos lados.",
        },
        { type: "heading", text: "Lo que se olvida" },
        {
          type: "list",
          items: [
            "**Vestimenta:** \"Formal. Por favor, deja el color lila para la quinceañera.\"",
            "**Cuántos están invitados:** \"Hemos reservado 2 lugares en su honor.\"",
            "**Fecha para confirmar:** más o menos un mes antes, para darle un número real al banquete.",
            "**Regalos:** no van en la invitación principal. Mejor pon la lista en la página del evento.",
          ],
        },
        { type: "heading", text: "Cuándo mandarlas" },
        {
          type: "paragraph",
          text: "De seis a ocho semanas antes para quienes viven cerca, y unos tres meses para quienes tienen que viajar. Antes de imprimir, pide que otra persona revise las fechas y las direcciones.",
        },
        { type: "tool", tool: "planning-timeline" },
      ],
      faqs: [
        {
          q: "¿Tengo que imprimir invitaciones?",
          a: "No. Muchas familias imprimen algunas para los abuelos y los padrinos, y a los demás les mandan un enlace por WhatsApp o mensaje. Así también es más fácil contar las respuestas.",
        },
        {
          q: "¿Cómo digo que no van niños?",
          a: "Escribe en cada invitación los nombres de quienes están invitados y cuántos lugares reservaste. Si alguien pregunta, contesta con cariño y directo.",
        },
      ],
      related: ["quince-padrinos", "plan-quince", "quince-court"],
    },
  },
];
