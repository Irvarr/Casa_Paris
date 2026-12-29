import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { button } from "@/components/ui";
import { Link } from "@/i18n/client";
import { fmt } from "@/i18n/define";
import { getI18n } from "@/i18n/server";
import { serverEnv } from "@/lib/env";
import { getClaim } from "@/lib/registry/queries";
import {
  cancelClaimAction,
  markBoughtAction,
} from "@/lib/registry/sponsor-actions";
import { cartLink } from "@/lib/shopify/links";
import { startPath } from "@/lib/site/start";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t.sponsor.claimReservedTitle };
}

export default async function ClaimPage({
  params,
}: PageProps<"/[lang]/registry/claim/[claimToken]">) {
  const { locale, t } = await getI18n();
  const { claimToken } = await params;
  const found = await getClaim(claimToken, locale);
  if (!found) notFound();

  const { claim, item, party, registryToken, deliveryNote } = found;
  const domain = serverEnv.shopifyDomain;
  const checkoutUrl =
    item.kind === "product" && item.product?.variantId && domain
      ? cartLink({
          domain,
          lines: [{ variantId: item.product.variantId, quantity: claim.quantity }],
          claimToken: claim.claimToken,
          note: `${party.name}: ${item.title}`,
          ref: "registry",
          locale,
        })
      : null;

  const values = { name: claim.sponsorName, event: party.name };
  const ended = claim.status === "released" || claim.status === "expired";
  const [title, body] = ended
    ? [t.sponsor.claimEndedTitle, t.sponsor.claimEndedBody]
    : claim.status === "reserved"
      ? [
          t.sponsor.claimReservedTitle,
          item.kind === "link"
            ? t.sponsor.claimReservedLink
            : t.sponsor.claimReservedShop,
        ]
      : claim.status === "confirmed"
        ? [
            fmt(t.sponsor.claimConfirmedTitle, values),
            fmt(t.sponsor.claimConfirmedBody, values),
          ]
        : [
            fmt(t.sponsor.claimPurchasedTitle, values),
            fmt(t.sponsor.claimPurchasedBody, values),
          ];

  return (
    <main className="mx-auto w-full max-w-xl flex-1 px-6 py-16">
      <p className="font-semibold text-brand-accent">{item.title}</p>
      <h1 className="mt-2 text-4xl sm:text-5xl">{title}</h1>
      <p className="mt-4 text-lg text-brand-text-light">{body}</p>

      {ended ? (
        <p className="mt-8">
          <Link href={`/registry/${registryToken}/${item.id}`} className={button.accent}>
            {t.sponsor.chooseAgain}
          </Link>
        </p>
      ) : null}

      {claim.status === "reserved" ? (
        <div className="mt-8 flex flex-wrap gap-3">
          {checkoutUrl ? (
            <a href={checkoutUrl} className={button.accent}>
              {t.sponsor.pay}
            </a>
          ) : null}
          {item.kind === "link" && item.externalUrl ? (
            <>
              <a
                href={item.externalUrl}
                target="_blank"
                rel="noopener noreferrer nofollow"
                className={button.accent}
              >
                {t.sponsor.openStore}
              </a>
              <form action={markBoughtAction}>
                <input type="hidden" name="claimToken" value={claim.claimToken} />
                <button type="submit" className={button.secondary}>
                  {t.sponsor.bought}
                </button>
              </form>
            </>
          ) : null}
        </div>
      ) : null}

      {deliveryNote && !ended ? (
        <section className="mt-10 rounded-card bg-brand-secondary p-6">
          <h2 className="text-xl">{t.sponsor.delivery}</h2>
          <p className="mt-2 whitespace-pre-wrap">{deliveryNote}</p>
        </section>
      ) : null}

      {claim.status === "reserved" || claim.status === "confirmed" ? (
        <div className="mt-10 border-t border-brand-border pt-6">
          <p className="text-sm text-brand-text-light">{t.sponsor.keepLink}</p>
          <details className="mt-2">
            <summary className="inline-flex min-h-10 cursor-pointer items-center text-sm text-brand-text-light underline underline-offset-4">
              {t.sponsor.change}
            </summary>
            <form
              action={cancelClaimAction}
              className="mt-2 flex flex-wrap items-center gap-3"
            >
              <input type="hidden" name="claimToken" value={claim.claimToken} />
              <span>{t.sponsor.changeConfirm}</span>
              <button type="submit" className={button.danger}>
                {t.sponsor.changeYes}
              </button>
            </form>
          </details>
        </div>
      ) : (
        <section className="mt-12 rounded-card border border-brand-border p-6">
          <h2 className="text-2xl">{t.sponsor.growTitle}</h2>
          <p className="mt-2 text-brand-text-light">{t.sponsor.growBody}</p>
          <p className="mt-4">
            <Link href={startPath(locale)} className={button.link}>
              {t.sponsor.growLink}
            </Link>
          </p>
        </section>
      )}
    </main>
  );
}
