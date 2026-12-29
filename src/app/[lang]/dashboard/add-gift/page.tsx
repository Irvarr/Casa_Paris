import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";

import { button } from "@/components/ui";
import { Link } from "@/i18n/client";
import { formatDate, formatMoney } from "@/i18n/format";
import { getI18n } from "@/i18n/server";
import { requireUser } from "@/lib/auth/require";
import { listParties } from "@/lib/parties/queries";
import { addProductToRegistryAction } from "@/lib/shop/actions";
import { getProduct } from "@/lib/shop/queries";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t.shop.addToRegistry };
}

/** Where "Add to my registry" in the shop lands, after signing in if needed. */
export default async function AddGiftPage({
  searchParams,
}: PageProps<"/[lang]/dashboard/add-gift">) {
  const { user, locale, t } = await requireUser();
  const { product: handle, variant: variantId } = await searchParams;
  const [product, parties] = await Promise.all([
    typeof handle === "string" ? getProduct(handle, locale) : null,
    listParties(user.id),
  ]);
  if (!product) notFound();
  const variant =
    product.variants.find((v) => v.id === variantId) ?? product.variants[0];

  return (
    <main className="mx-auto max-w-2xl px-6 py-12">
      <h1 className="text-4xl">{t.shop.pickEventTitle}</h1>
      <p className="mt-3 text-brand-text-light">
        {parties.length > 0 ? t.shop.pickEventBody : t.shop.pickEventNone}
      </p>

      <div className="mt-8 flex items-center gap-4">
        {product.image ? (
          <div className="relative h-28 w-22 shrink-0 overflow-hidden rounded-brand bg-brand-secondary">
            <Image src={product.image} alt="" fill sizes="88px" className="object-cover" />
          </div>
        ) : null}
        <div>
          <p className="text-lg font-semibold">{product.title}</p>
          <p className="text-brand-text-light">
            {[
              product.variants.length > 1 ? variant?.title : null,
              variant
                ? formatMoney(variant.priceCents, locale, product.currency)
                : null,
            ]
              .filter(Boolean)
              .join(" · ")}
          </p>
        </div>
      </div>

      {parties.length > 0 ? (
        <ul className="mt-8 divide-y divide-brand-border border-y border-brand-border">
          {parties.map((party) => (
            <li
              key={party.id}
              className="flex flex-wrap items-center justify-between gap-4 py-4"
            >
              <div>
                <p className="text-lg font-semibold">{party.name}</p>
                <p className="text-sm text-brand-text-light">
                  {formatDate(party.eventDate, locale) ?? t.common.dateNotSet}
                </p>
              </div>
              <form action={addProductToRegistryAction}>
                <input type="hidden" name="partyId" value={party.id} />
                <input type="hidden" name="productId" value={product.id} />
                <input type="hidden" name="variantId" value={variant?.id ?? ""} />
                <button type="submit" className={button.primary}>
                  {t.shop.pickEventSubmit}
                  <span className="sr-only"> {party.name}</span>
                </button>
              </form>
            </li>
          ))}
        </ul>
      ) : (
        <Link href="/dashboard/parties/new" className={`${button.primary} mt-8`}>
          {t.party.newEvent}
        </Link>
      )}
    </main>
  );
}
