import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";

import { PasscodeGate } from "@/components/sites/passcode-gate";
import { button } from "@/components/ui";
import { I18nProvider, Link } from "@/i18n/client";
import { fmt } from "@/i18n/define";
import { daysUntil, formatDate, formatTime } from "@/i18n/format";
import { getI18n } from "@/i18n/server";
import { getSession } from "@/lib/auth/session";
import { courtRoleLabel } from "@/lib/parties/labels";
import {
  listCourtMembers,
  listRoles,
  listSponsorships,
} from "@/lib/parties/queries";
import { hasPass } from "@/lib/sites/access";
import { getGuestForSite, getSiteBySlug } from "@/lib/sites/queries";
import { getSiteTheme, themeStyle } from "@/lib/sites/themes";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/e/[slug]">): Promise<Metadata> {
  const { t } = await getI18n();
  const found = await getSiteBySlug((await params).slug);
  // The name of a private or unpublished event isn't revealed in a preview.
  if (!found?.site.isPublished || found.site.passcode) {
    return { title: { absolute: t.event.passcodeTitle } };
  }
  return { title: { absolute: found.party.name } };
}

export default async function EventSitePage({
  params,
  searchParams,
}: PageProps<"/[lang]/e/[slug]">) {
  const { locale, t } = await getI18n();
  const { slug } = await params;
  const { g } = await searchParams;
  const found = await getSiteBySlug(slug);
  if (!found) notFound();

  const { site, party } = found;
  const isOwner = (await getSession())?.id === party.ownerUserId;
  if (!site.isPublished && !isOwner) notFound();

  const theme = themeStyle(getSiteTheme(site.theme));
  // A personal invitation link is proof enough; those guests skip the passcode.
  const guest = typeof g === "string" ? await getGuestForSite(party.id, g) : null;
  const locked =
    site.passcode && !isOwner && !guest && !(await hasPass(slug, site.passcode));

  if (locked) {
    return (
      <main style={theme} className="flex flex-1 flex-col">
        <div className="papel-picado bg-brand-accent" aria-hidden />
        <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center px-6 py-20 text-center">
          <h1 className="text-4xl text-brand-primary">{t.event.passcodeTitle}</h1>
          <p className="mt-3 text-brand-text-light">{t.event.passcodeBody}</p>
          <I18nProvider locale={locale} messages={{ event: t.event }}>
            <PasscodeGate slug={slug} />
          </I18nProvider>
        </div>
      </main>
    );
  }

  const { content } = site;
  const [court, roles, sponsorships] = content.showCourt
    ? await Promise.all([
        listCourtMembers(party.id),
        listRoles(party.eventType, undefined, locale),
        listSponsorships(party.eventType, undefined, locale),
      ])
    : [[], [], []];
  const sponsors = court.filter((member) => member.sponsorshipCategoryKey);
  const attendants = court.filter((member) => !member.sponsorshipCategoryKey);

  const quince = party.eventType === "quinceanera";
  const when = formatDate(party.eventDate, locale, "full");
  const days = party.eventDate ? daysUntil(party.eventDate) : null;
  const moments = content.schedule.filter((moment) => moment.title);

  return (
    <main style={theme} className="flex-1">
      {site.isPublished ? null : (
        <p role="status" className="bg-brand-text px-6 py-3 text-center text-sm text-white">
          {t.event.previewBanner}
        </p>
      )}

      <header className="bg-[var(--site-hero)] text-white">
        <div className="papel-picado bg-brand-marigold" aria-hidden />
        <div className="mx-auto max-w-4xl px-6 pt-20 pb-24 text-center sm:pt-28 sm:pb-32">
          <h1 className="text-6xl break-words sm:text-8xl">{party.name}</h1>
          {content.welcome ? (
            <p className="mx-auto mt-6 max-w-xl text-lg text-white/90 sm:text-xl">
              {content.welcome}
            </p>
          ) : null}
          {when ? <p className="mt-8 text-xl font-semibold">{when}</p> : null}
          {party.eventLocation ? (
            <p className="mt-1 text-white/90">{party.eventLocation}</p>
          ) : null}
          {content.showCountdown && days !== null ? (
            <p className="mt-10">
              {days > 0 ? (
                <>
                  <span className="font-heading text-6xl">{days}</span>{" "}
                  <span className="text-xl">
                    {days === 1 ? t.event.day : t.event.days}
                  </span>
                </>
              ) : (
                <span className="text-xl">
                  {days === 0 ? t.event.today : t.event.after}
                </span>
              )}
            </p>
          ) : null}
          {party.eventDate && days !== null && days >= 0 ? (
            <p className="mt-6">
              <a
                href={calendarUrl(party.name, party.eventDate, party.eventLocation)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-10 items-center text-white underline underline-offset-4"
              >
                {t.event.calendar}
              </a>
            </p>
          ) : null}
        </div>
      </header>

      {days === null || days >= 0 ? (
        <Section
          title={guest ? fmt(t.event.rsvpNamed, { name: guest.fullName }) : t.event.rsvp}
        >
          {guest ? (
            <>
              {guest.rsvpStatus === "pending" ? null : (
                <p className="mb-5 text-brand-text-light">{t.event.rsvpDone}</p>
              )}
              <Link href={`/rsvp/${guest.inviteToken}`} className={button.accent}>
                {guest.rsvpStatus === "pending" ? t.event.rsvpButton : t.event.rsvpChange}
              </Link>
            </>
          ) : (
            <p className="text-lg">{t.event.rsvpFind}</p>
          )}
        </Section>
      ) : null}

      {moments.length > 0 ? (
        <Section title={t.event.schedule} tinted>
          <ol className="flex flex-col gap-8">
            {moments.map((moment, index) => (
              <li key={index} className="grid gap-x-8 gap-y-1 sm:grid-cols-[8rem_1fr]">
                <p className="font-heading text-2xl text-brand-accent">
                  {formatTime(moment.time, locale)}
                </p>
                <div>
                  <h3 className="text-2xl">{moment.title}</h3>
                  {moment.place ? <p className="mt-1">{moment.place}</p> : null}
                  {moment.address ? (
                    <p className="text-brand-text-light">
                      {moment.address}{" "}
                      <a
                        href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                          [moment.place, moment.address].filter(Boolean).join(", "),
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={button.link}
                      >
                        {t.event.map}
                      </a>
                    </p>
                  ) : null}
                  {moment.notes ? (
                    <p className="mt-1 text-brand-text-light">{moment.notes}</p>
                  ) : null}
                </div>
              </li>
            ))}
          </ol>
        </Section>
      ) : null}

      {content.dressCode ? (
        <Section title={t.event.dress}>
          <p className="text-lg whitespace-pre-wrap">{content.dressCode}</p>
        </Section>
      ) : null}

      {content.story ? (
        <Section title={t.event.story} tinted>
          <p className="text-lg whitespace-pre-wrap">{content.story}</p>
        </Section>
      ) : null}

      {attendants.length > 0 ? (
        <Section title={quince ? t.event.court : t.event.courtWedding}>
          <NameList
            people={attendants.map((member) => ({
              id: member.id,
              name: member.fullName,
              role: courtRoleLabel(member, roles, sponsorships, t.court.other),
            }))}
          />
        </Section>
      ) : null}

      {sponsors.length > 0 ? (
        <Section title={t.event.sponsors} tinted>
          <NameList
            people={sponsors.map((member) => ({
              id: member.id,
              name: member.fullName,
              role:
                sponsorships.find((s) => s.key === member.sponsorshipCategoryKey)
                  ?.label ?? "",
            }))}
          />
        </Section>
      ) : null}

      {content.showRegistry && found.registryToken ? (
        <Section title={quince ? t.event.giftsQuince : t.event.giftsWedding}>
          <p className="text-lg">
            {quince ? t.event.giftsBodyQuince : t.event.giftsBodyWedding}
          </p>
          <p className="mt-6">
            <Link href={`/registry/${found.registryToken}`} className={button.secondary}>
              {t.event.giftsLink}
            </Link>
          </p>
        </Section>
      ) : null}

      {content.faq.length > 0 ? (
        <Section title={t.event.faq} tinted>
          <dl className="flex flex-col gap-6">
            {content.faq.map((entry, index) => (
              <div key={index}>
                <dt className="text-lg font-semibold">{entry.question}</dt>
                <dd className="mt-1 whitespace-pre-wrap text-brand-text-light">
                  {entry.answer}
                </dd>
              </div>
            ))}
          </dl>
        </Section>
      ) : null}
    </main>
  );
}

function Section({
  title,
  tinted = false,
  children,
}: {
  title: string;
  tinted?: boolean;
  children: ReactNode;
}) {
  return (
    <section className={tinted ? "bg-brand-secondary" : ""}>
      <div className="mx-auto grid max-w-4xl gap-x-12 gap-y-6 px-6 py-14 sm:py-20 md:grid-cols-[1fr_2fr]">
        <h2 className="text-3xl text-brand-primary sm:text-4xl">{title}</h2>
        <div>{children}</div>
      </div>
    </section>
  );
}

function NameList({ people }: { people: { id: string; name: string; role: string }[] }) {
  return (
    <ul className="grid gap-x-8 gap-y-5 sm:grid-cols-2">
      {people.map((person) => (
        <li key={person.id}>
          <p className="text-lg font-semibold">{person.name}</p>
          <p className="text-brand-text-light">{person.role}</p>
        </li>
      ))}
    </ul>
  );
}

/** An all-day entry: the site knows the date, and times differ per moment. */
function calendarUrl(title: string, date: string, location: string | null): string {
  const end = new Date(`${date}T00:00:00Z`);
  end.setUTCDate(end.getUTCDate() + 1);
  const compact = (iso: string) => iso.slice(0, 10).replace(/-/g, "");
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: title,
    dates: `${compact(date)}/${compact(end.toISOString())}`,
  });
  if (location) params.set("location", location);
  return `https://calendar.google.com/calendar/render?${params}`;
}
