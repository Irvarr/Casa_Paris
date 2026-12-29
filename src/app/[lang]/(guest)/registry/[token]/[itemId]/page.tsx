import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";

import { ClaimForm } from "@/components/registry/claim-form";
import { SponsorPrice } from "@/components/registry/sponsor-price";
import { I18nProvider, Link } from "@/i18n/client";
import { fmt } from "@/i18n/define";
import { getI18n } from "@/i18n/server";
import { getPublicRegistry, listRegistryItems } from "@/lib/registry/queries";

export const dynamic = "force-dynamic";

async function load(params: Promise<{ token: string; itemId: string }>) {
  const { locale, t } = await getI18n();
  const { token, itemId } = await params;
  const registry = await getPublicRegistry(token);
  if (!registry) return null;
  const items = await listRegistryItems(registry.party.id, locale);
  const item = items.find((i) => i.id === itemId && !i.isHidden);
  return item ? { token, item, party: registry.party, locale, t } : null;
}

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/registry/[token]/[itemId]">): Promise<Metadata> {
  const found = await load(params);
  return { title: found ? `${found.item.title} · ${found.party.name}` : undefined };
}

export default async function RegistryItemPage({
  params,
}: PageProps<"/[lang]/registry/[token]/[itemId]">) {
  const found = await load(params);
  if (!found) notFound();
  const { token, item, party, locale, t } = found;

  const remaining = item.quantity - item.claimedQuantity;
  const soldOut = item.kind === "product" && !item.product?.available;
  const source =
    item.kind === "product"
      ? t.sponsor.fromShop
      : item.kind === "link"
        ? t.sponsor.offsite
        : t.sponsor.inPerson;

  return (
    <main className="mx-auto w-full max-w-4xl flex-1 px-6 py-10">
      <Link
        href={`/registry/${token}`}
        className="text-sm text-brand-text-light transition-colors hover:text-brand-accent"
      >
        ← {t.sponsor.back}
      </Link>

      <div className="mt-6 grid gap-10 md:grid-cols-2">
        <div>
          {item.product?.image ? (
            <Image
              src={item.product.image}
              alt={item.product.title}
              width={800}
              height={800}
              priority
              className="mb-6 aspect-square w-full rounded-card object-cover"
            />
          ) : null}
          <p className="font-semibold text-brand-accent">{party.name}</p>
          <h1 className="mt-1 text-4xl">{item.title}</h1>
          <p className="mt-3 text-xl">
            <SponsorPrice item={item} locale={locale} t={t.sponsor} />
          </p>
          <p className="mt-1 text-brand-text-light">
            {[item.product?.variantTitle, source].filter(Boolean).join(" · ")}
          </p>
          {item.description ? (
            <p className="mt-4 whitespace-pre-wrap">{item.description}</p>
          ) : null}
          {item.quantity > 1 && remaining > 0 ? (
            <p className="mt-4 font-semibold text-brand-primary">
              {fmt(t.sponsor.remaining, { count: remaining })}
            </p>
          ) : null}
        </div>

        <section className="self-start rounded-card bg-brand-surface p-6">
          {remaining <= 0 ? (
            <p className="text-lg">{t.sponsor.taken}</p>
          ) : soldOut ? (
            <p className="text-lg">{t.sponsor.soldOut}</p>
          ) : (
            <>
              <h2 className="text-2xl">{t.sponsor.formTitle}</h2>
              <div className="mt-5">
                <I18nProvider locale={locale} messages={{ sponsor: t.sponsor }}>
                  <ClaimForm
                    token={token}
                    itemId={item.id}
                    kind={item.kind}
                    remaining={remaining}
                    defaultName={item.assigned?.fullName ?? ""}
                  />
                </I18nProvider>
              </div>
            </>
          )}
        </section>
      </div>
    </main>
  );
}
