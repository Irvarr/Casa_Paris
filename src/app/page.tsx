import Link from "next/link";

const tools = [
  {
    title: "Style quizzes",
    body: "Find the gown silhouette, veil, or celebration vibe that fits you — in about two minutes.",
    href: "/quizzes",
    cta: "Take a quiz",
  },
  {
    title: "Build your court",
    body: "Wedding party or corte de honor: assign roles, track padrinos by sponsorship, keep contact info in one place.",
    href: "/dashboard",
    cta: "Start planning",
  },
  {
    title: "Track RSVPs",
    body: "Send invitations, collect yes / no / maybe with plus-ones, and watch the headcount update live.",
    href: "/dashboard",
    cta: "Manage guests",
  },
  {
    title: "Stay on schedule",
    body: "A milestone checklist tailored to your event, counting back from twelve months out.",
    href: "/dashboard",
    cta: "See the checklist",
  },
];

export default function HomePage() {
  return (
    <main className="flex-1">
      <section className="mx-auto max-w-3xl px-6 pt-24 pb-16 text-center">
        <p className="text-sm uppercase tracking-[0.2em] text-brand-text-light">
          Casa Paris
        </p>
        <h1 className="mt-6 text-4xl leading-tight sm:text-5xl">
          Everything for the day — and the year before it.
        </h1>
        <p className="mt-6 text-lg text-brand-text-light">
          Quizzes to find your style, and free planning tools for weddings and
          quinceañeras. Bring your court, your guest list, and your timeline
          into one place.
        </p>
        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <Link
            href="/quizzes"
            className="rounded-brand bg-brand-primary px-6 py-3 text-white transition-colors hover:bg-brand-accent"
          >
            Take a style quiz
          </Link>
          <Link
            href="/dashboard"
            className="rounded-brand border border-brand-border px-6 py-3 text-brand-accent transition-colors hover:bg-brand-secondary"
          >
            Start planning
          </Link>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-6 pb-24">
        <ul className="grid gap-4 sm:grid-cols-2">
          {tools.map((tool) => (
            <li
              key={tool.title}
              className="rounded-brand border border-brand-border bg-brand-surface p-6"
            >
              <h2 className="text-xl">{tool.title}</h2>
              <p className="mt-2 text-brand-text-light">{tool.body}</p>
              <Link
                href={tool.href}
                className="mt-4 inline-block text-brand-accent underline underline-offset-4"
              >
                {tool.cta}
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
