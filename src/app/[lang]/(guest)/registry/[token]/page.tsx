import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";

import { SponsorPrice } from "@/components/registry/sponsor-price";
import { button } from "@/components/ui";
import { Link } from "@/i18n/client";
import { fmt } from "@/i18n/define";
import { formatDate } from "@/i18n/format";
import { getI18n } from "@/i18n/server";
import { getPublicRegistry, listRegistryItems } from "@/lib/registry/queries";

/** Availability must be live: a cached page would offer a gift already taken. */
export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/registry/[token]">): Promise<Metadata> {
  const { t } = await getI18n();
  const registry = await getPublicRegistry((await params).token);
  if (!registry) return { title: t.common.notFoundTitle };
  return {
    title: fmt(
      registry.party.eventType === "quinceanera"
        ? t.sponsor.pageTitleQuince
        : t.sponsor.pageTitleWedding,
      { event: registry.party.name },
    ),
  };
}

export default async function PublicRegistryPage({
  params,
}: PageProps<"/[lang]/registry/[token]">) {
  const { locale, t } = await getI18n();
  const { token } = await params;
  const registry = await getPublicRegistry(token);
  if (!registry) notFound();

  const { party, message } = registry;
  const quince = party.eventType === "quinceanera";
  const items = (await listRegistryItems(party.id, locale)).filter(
    (item) => !item.isHidden,
  );
  const open = items.filter((item) => item.claimedQuantity < item.quantity);
  const taken = items.filter((item) => item.claimedQuantity >= item.quantity);
  const when = formatDate(party.eventDate, locale, "full");

  return (
    <main className="mx-auto w-full max-w-4xl flex-1 px-6 py-14">
      <p className="font-semibold text-brand-accent">{t.common[party.eventType]}</p>
      <h1 className="mt-2 text-4xl sm:text-6xl">{party.name}</h1>
      {when ? <p className="mt-3 text-brand-text-light">{when}</p> : null}
      <p className="mt-6 max-w-2xl whitespace-pre-wrap text-lg">
        {message ?? (quince ? t.sponsor.introQuince : t.sponsor.introWedding)}
      </p>
      {message ? (
        <p className="mt-3 max-w-2xl text-brand-text-light">
          {quince ? t.sponsor.introQuince : t.sponsor.introWedding}
        </p>
      ) : null}

      {items.length === 0 ? (
        <p className="mt-12 text-lg text-brand-text-light">{t.sponsor.empty}</p>
      ) : (
        <section className="mt-12">
          <h2 className="text-3xl">{t.sponsor.openTitle}</h2>
          {open.length === 0 ? (
            <p className="mt-3 text-lg text-brand-text-light">{t.sponsor.allTaken}</p>
          ) : (
            <ul className="mt-6 grid gap-5 sm:grid-cols-2">
              {open.map((item) => (
                <li
                  key={item.id}
                  className="flex flex-col overflow-hidden rounded-card border border-brand-border bg-brand-bg"
                >
                  {item.product?.image ? (
                    <Image
                      src={item.product.image}
                      alt=""
                      width={600}
                      height={450}
                      className="aspect-4/3 w-full object-cover"
                    />
                  ) : null}
                  <div className="flex flex-1 flex-col p-6">
                    <h3 className="text-2xl">{item.title}</h3>
                    <p className="mt-1 text-brand-text-light">
                      <SponsorPrice item={item} locale={locale} t={t.sponsor} />
                    </p>
                    {item.description ? (
                      <p className="mt-2 text-brand-text-light">{item.description}</p>
                    ) : null}
                    {item.quantity > 1 ? (
                      <p className="mt-2 text-sm font-semibold text-brand-primary">
                        {fmt(t.sponsor.remaining, {
                          count: item.quantity - item.claimedQuantity,
                        })}
                      </p>
                    ) : null}
                    <div className="mt-auto pt-5">
                      {item.assigned ? (
                        <p className="mb-2 text-sm text-brand-text-light">
                          {fmt(t.sponsor.savedFor, { name: item.assigned.fullName })}
                        </p>
                      ) : null}
                      <Link
                        href={`/registry/${token}/${item.id}`}
                        className={item.assigned ? button.secondary : button.accent}
                      >
                        {item.assigned
                          ? t.sponsor.thatsMe
                          : quince &&
                              (item.sponsorshipKey || item.kind === "in_person")
                            ? t.sponsor.choose
                            : t.sponsor.chooseGift}
                        <span className="sr-only">: {item.title}</span>
                      </Link>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      {taken.length > 0 ? (
        <section className="mt-12">
          <h2 className="text-2xl">{t.sponsor.takenTitle}</h2>
          <ul className="mt-4 flex flex-wrap gap-2">
            {taken.map((item) => (
              <li
                key={item.id}
                className="rounded-full bg-brand-secondary px-4 py-1.5 text-brand-primary"
              >
                <span aria-hidden>✓ </span>
                {item.title}
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </main>
  );
}
