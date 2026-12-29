import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";

import { BagLink } from "@/components/shop/bag-view";
import { ProductGrid } from "@/components/shop/product-grid";
import { Breadcrumbs } from "@/components/site/breadcrumbs";
import type { Locale } from "@/i18n/config";
import { getI18n } from "@/i18n/server";
import { pageMetadata } from "@/lib/seo/metadata";
import { listCollections, listProducts } from "@/lib/shop/queries";

export const revalidate = 3600;
export const generateStaticParams = () => [];

const findCollection = cache(async (handle: string, locale: Locale) =>
  (await listCollections(locale)).find((row) => row.handle === handle),
);

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/shop/collections/[handle]">): Promise<Metadata> {
  const { locale, t } = await getI18n();
  const { handle } = await params;
  const collection = await findCollection(handle, locale);
  if (!collection) return {};
  return pageMetadata({
    locale,
    path: `/shop/collections/${handle}`,
    title: collection.title,
    description: collection.description.slice(0, 160) || t.shop.description,
  });
}

export default async function CollectionPage({
  params,
}: PageProps<"/[lang]/shop/collections/[handle]">) {
  const { locale, t } = await getI18n();
  const { handle } = await params;
  const collection = await findCollection(handle, locale);
  if (!collection) notFound();
  const products = await listProducts(locale, { collection: handle });

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <Breadcrumbs
          locale={locale}
          trail={[
            { name: t.shop.title, path: "/shop" },
            { name: collection.title, path: `/shop/collections/${handle}` },
          ]}
        />
        <BagLink />
      </div>
      <h1 className="mt-4 text-4xl sm:text-5xl">{collection.title}</h1>
      {collection.description ? (
        <p className="mt-4 max-w-2xl text-lg text-brand-text-light">
          {collection.description}
        </p>
      ) : null}
      <div className="mt-10">
        <ProductGrid products={products} locale={locale} t={t.shop} />
      </div>
    </>
  );
}
