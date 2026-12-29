import type { Metadata } from "next";

import { BagLink } from "@/components/shop/bag-view";
import { ProductGrid } from "@/components/shop/product-grid";
import { button } from "@/components/ui";
import { Link } from "@/i18n/client";
import { getI18n } from "@/i18n/server";
import { pageMetadata } from "@/lib/seo/metadata";
import { hasProducts, listCollections, listProducts } from "@/lib/shop/queries";

/** The catalog sync revalidates this directly; the timer is a safety net. */
export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const { locale, t } = await getI18n();
  return {
    ...pageMetadata({
      locale,
      path: "/shop",
      title: t.shop.title,
      description: t.shop.description,
    }),
    // Nothing to find here until there are products.
    robots: (await hasProducts()) ? undefined : { index: false },
  };
}

export default async function ShopPage() {
  const { locale, t } = await getI18n();
  const [products, collections] = await Promise.all([
    listProducts(locale),
    listCollections(locale),
  ]);

  if (products.length === 0) {
    return (
      <div className="max-w-xl py-10">
        <h1 className="text-4xl sm:text-5xl">{t.shop.soonTitle}</h1>
        <p className="mt-4 text-lg text-brand-text-light">{t.shop.soonBody}</p>
        <Link href="/tools/padrino-list" className={`${button.primary} mt-8`}>
          {t.shop.soonLink}
        </Link>
      </div>
    );
  }

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <h1 className="text-4xl sm:text-5xl">{t.shop.title}</h1>
        <BagLink />
      </div>
      <p className="mt-4 max-w-2xl text-lg text-brand-text-light">{t.shop.intro}</p>

      {collections.length > 0 ? (
        <nav aria-label={t.shop.collections} className="mt-8">
          <ul className="flex flex-wrap gap-2">
            {collections.map((collection) => (
              <li key={collection.handle}>
                <Link
                  href={`/shop/collections/${collection.handle}`}
                  className="inline-flex min-h-11 items-center rounded-full border border-brand-border px-4 transition-colors hover:border-brand-primary"
                >
                  {collection.title}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      ) : null}

      <h2 className="sr-only">{t.shop.everything}</h2>
      <div className="mt-10">
        <ProductGrid products={products} locale={locale} t={t.shop} />
      </div>
    </>
  );
}
