import type { Metadata } from "next";

import { PartyHeader } from "@/components/dashboard/party-header";
import {
  RegistrySettings,
  SponsorshipPicker,
} from "@/components/registry/registry-forms";
import {
  AddItem,
  RegistryItems,
  type ClaimView,
} from "@/components/registry/registry-items";
import { ProductChoice } from "@/components/registry/product-choice";
import { CopyButton, WhatsAppLink } from "@/components/share";
import { button } from "@/components/ui";
import { I18nProvider, Link } from "@/i18n/client";
import { localePath } from "@/i18n/config";
import { fmt } from "@/i18n/define";
import { formatMoney } from "@/i18n/format";
import { getMessages } from "@/i18n/messages";
import { getI18n } from "@/i18n/server";
import { requirePartyPage } from "@/lib/auth/require";
import { absoluteUrl } from "@/lib/env";
import { listCourtMembers, listSponsorships } from "@/lib/parties/queries";
import {
  setRegistryPublishedAction,
  toggleThankedAction,
} from "@/lib/registry/actions";
import {
  ensureRegistry,
  listActiveClaims,
  listRegistryItems,
  summarizeRegistry,
} from "@/lib/registry/queries";
import { listProducts } from "@/lib/shop/queries";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t.registry.titleQuince };
}

export default async function RegistryPage({
  params,
}: PageProps<"/[lang]/dashboard/parties/[partyId]/registry">) {
  const { party, locale, t } = await requirePartyPage(params);
  const quince = party.eventType === "quinceanera";

  const [registry, items, court, sponsorships, products] = await Promise.all([
    ensureRegistry(party.id),
    listRegistryItems(party.id, locale),
    listCourtMembers(party.id),
    listSponsorships(party.eventType, undefined, locale),
    listProducts(locale),
  ]);
  const claims = await listActiveClaims(party.id);
  const summary = summarizeRegistry(items, claims);

  const guestCopy = getMessages(party.locale).registry;
  const path = `/registry/${registry.token}`;
  const publicUrl = absoluteUrl(localePath(party.locale, path));
  const listed = new Set(items.map((item) => item.sponsorshipKey));
  const now = new Date();

  const claimViews: ClaimView[] = claims.map((claim) => ({
    id: claim.id,
    itemId: claim.itemId,
    status: claim.status,
    sponsorName: claim.sponsorName,
    sponsorEmail: claim.sponsorEmail,
    message: claim.message,
    orderName: claim.shopifyOrderName,
    isDuplicate: claim.isDuplicate,
    quantity: claim.quantity,
    paidUnits: claim.paidUnits,
    hoursLeft: claim.expiresAt
      ? Math.max(1, Math.round((claim.expiresAt.getTime() - now.getTime()) / 3_600_000))
      : 0,
    thanked: claim.thankedAt !== null,
  }));
  const itemTitles = new Map(items.map((item) => [item.id, item.title]));
  const courtOptions = court.map(({ id, fullName }) => ({ id, fullName }));

  const stats = [
    { label: t.registry.summaryTotal, value: summary.total },
    { label: t.registry.summaryCovered, value: summary.covered },
    { label: t.registry.summaryOpen, value: summary.open },
    {
      label: t.registry.summaryValue,
      value: formatMoney(summary.coveredCents, locale),
    },
  ];

  return (
    <I18nProvider locale={locale} messages={{ registry: t.registry }}>
      <main className="mx-auto max-w-3xl px-6 py-12">
        <PartyHeader
          party={party}
          title={quince ? t.registry.titleQuince : t.registry.titleWedding}
        >
          {t.registry.intro}
        </PartyHeader>

        <section className="mt-8 rounded-card bg-brand-primary p-6 text-white">
          <h2 className="text-2xl">
            {registry.isPublished ? t.registry.statusLive : t.registry.statusOff}
          </h2>
          {registry.isPublished ? (
            <>
              <p className="mt-2 break-all text-white/85">{publicUrl}</p>
              <div className="mt-4 flex flex-wrap gap-3">
                <WhatsAppLink
                  text={fmt(
                    quince ? guestCopy.whatsappQuince : guestCopy.whatsappWedding,
                    { event: party.name, url: publicUrl },
                  )}
                />
                <CopyButton prominent value={publicUrl} />
              </div>
            </>
          ) : null}
          <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2">
            <form action={setRegistryPublishedAction}>
              <input type="hidden" name="partyId" value={party.id} />
              <input
                type="hidden"
                name="publish"
                value={registry.isPublished ? "false" : "true"}
              />
              <button
                type="submit"
                className={
                  registry.isPublished
                    ? "min-h-10 cursor-pointer text-sm text-white/85 underline underline-offset-4"
                    : button.accent
                }
              >
                {registry.isPublished ? t.registry.unpublish : t.registry.publish}
              </button>
            </form>
            {registry.isPublished ? (
              <Link
                href={path}
                className="inline-flex min-h-10 items-center text-sm text-white/85 underline underline-offset-4"
              >
                {t.registry.view}
              </Link>
            ) : null}
          </div>
        </section>

        <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-5 rounded-card bg-brand-secondary p-6 sm:grid-cols-4">
          {stats.map((stat) => (
            <div key={stat.label}>
              <dt className="text-sm text-brand-text-light">{stat.label}</dt>
              <dd className="font-heading text-3xl text-brand-primary">
                {stat.value}
              </dd>
            </div>
          ))}
        </dl>

        <section className="mt-12">
          <h2 className="text-2xl">{t.registry.itemsTitle}</h2>
          <div className="mt-4">
            <RegistryItems
              items={items}
              claims={claimViews}
              emptyText={
                sponsorships.length > 0 && quince
                  ? t.registry.itemsEmpty
                  : t.registry.itemsEmptyWedding
              }
              partyId={party.id}
              eventName={party.name}
              court={courtOptions}
              sponsorships={sponsorships}
              products={products}
              registryUrl={publicUrl}
              whatsapp={{
                named: guestCopy.whatsappItem,
                unnamed: guestCopy.whatsappItemNoName,
              }}
              canEmail={Boolean(process.env.RESEND_API_KEY)}
              isPublished={registry.isPublished}
            />
          </div>
        </section>

        <section className="mt-10 rounded-card border border-brand-border p-6">
          <h2 className="text-2xl">{t.registry.startTitle}</h2>
          <p className="mt-2 text-brand-text-light">{t.registry.startBody}</p>
          <div className="mt-4">
            <SponsorshipPicker
              key={items.length}
              partyId={party.id}
              options={sponsorships
                .filter((option) => !listed.has(option.key))
                .map((option) => ({
                  key: option.key,
                  label: option.label,
                  sponsors: court
                    .filter((m) => m.sponsorshipCategoryKey === option.key)
                    .map((m) => m.fullName),
                }))}
            />
          </div>
        </section>

        <section className="mt-6 rounded-card border border-brand-border p-6">
          <h2 className="text-2xl">{t.registry.addTitle}</h2>
          <div className="mt-5">
            <AddItem
              partyId={party.id}
              court={courtOptions}
              sponsorships={sponsorships}
            />
          </div>
          {products.length > 0 ? (
            <div className="mt-6 border-t border-brand-border pt-4">
              <ProductChoice partyId={party.id} products={products.slice(0, 60)} />
            </div>
          ) : null}
        </section>

        <section className="mt-6 rounded-card border border-brand-border p-6">
          <h2 className="text-2xl">{t.registry.settingsTitle}</h2>
          <div className="mt-5">
            <RegistrySettings
              partyId={party.id}
              message={registry.message}
              deliveryNote={registry.deliveryNote}
            />
          </div>
        </section>

        <section className="mt-12">
          <h2 className="text-2xl">{t.registry.giftsTitle}</h2>
          <p className="mt-2 text-brand-text-light">
            {claimViews.length === 0 ? t.registry.giftsEmpty : t.registry.giftsBody}
          </p>
          {claimViews.length > 0 ? (
            <ul className="mt-4 divide-y divide-brand-border border-y border-brand-border">
              {claimViews.map((claim) => (
                <li
                  key={claim.id}
                  className="flex flex-wrap items-start justify-between gap-3 py-4"
                >
                  <div className="min-w-0">
                    <p>
                      <span className="font-semibold">{claim.sponsorName}</span>
                      {" · "}
                      {itemTitles.get(claim.itemId)}
                    </p>
                    {claim.message ? (
                      <p className="mt-1 whitespace-pre-wrap text-brand-text-light">
                        “{claim.message}”
                      </p>
                    ) : null}
                    {claim.sponsorEmail ? (
                      <p className="mt-1 text-sm">
                        <a
                          href={`mailto:${claim.sponsorEmail}`}
                          className={button.link}
                        >
                          {claim.sponsorEmail}
                        </a>
                      </p>
                    ) : null}
                  </div>
                  <form action={toggleThankedAction}>
                    <input type="hidden" name="partyId" value={party.id} />
                    <input type="hidden" name="claimId" value={claim.id} />
                    <button
                      type="submit"
                      aria-pressed={claim.thanked}
                      className={`${button.quiet} aria-pressed:bg-brand-secondary aria-pressed:font-semibold aria-pressed:text-brand-primary`}
                    >
                      {claim.thanked ? `✓ ${t.registry.thanked}` : t.registry.thank}
                    </button>
                  </form>
                </li>
              ))}
            </ul>
          ) : null}
        </section>
      </main>
    </I18nProvider>
  );
}
