import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { cache } from "react";

import { BagLink } from "@/components/shop/bag-view";
import { BuyBox } from "@/components/shop/buy-box";
import { ProductGrid } from "@/components/shop/product-grid";
import { Breadcrumbs } from "@/components/site/breadcrumbs";
import { localePath } from "@/i18n/config";
import { fmt } from "@/i18n/define";
import { getI18n } from "@/i18n/server";
import { absoluteUrl } from "@/lib/env";
import { sponsorships } from "@/lib/planning/sponsorships";
import { JsonLd } from "@/lib/seo/json-ld";
import { pageMetadata } from "@/lib/seo/metadata";
import { getProduct, listProducts } from "@/lib/shop/queries";

export const revalidate = 3600;
export const generateStaticParams = () => [];

const findProduct = cache(getProduct);

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/shop/products/[handle]">): Promise<Metadata> {
  const { locale, t } = await getI18n();
  const { handle } = await params;
  const product = await findProduct(handle, locale);
  if (!product) return {};
  return pageMetadata({
    locale,
    path: `/shop/products/${handle}`,
    title: product.title,
    description: product.description.slice(0, 160) || t.shop.description,
    image: product.image ?? undefined,
  });
}

export default async function ProductPage({
  params,
}: PageProps<"/[lang]/shop/products/[handle]">) {
  const { locale, t } = await getI18n();
  const { handle } = await params;
  const product = await findProduct(handle, locale);
  if (!product) notFound();

  const url = absoluteUrl(localePath(locale, `/shop/products/${handle}`));
  const traditions = [
    ...new Map(
      sponsorships
        .filter((row) => product.sponsorshipKeys.includes(row.key))
        .map((row) => [row.key, locale === "es" ? row.labelEs : row.label]),
    ).values(),
  ];
  const related = (
    await listProducts(locale, {
      sponsorshipKeys: product.sponsorshipKeys,
      limit: 5,
    })
  )
    .filter((other) => other.id !== product.id)
    .slice(0, 4);

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <Breadcrumbs
          locale={locale}
          trail={[
            { name: t.shop.title, path: "/shop" },
            { name: product.title, path: `/shop/products/${handle}` },
          ]}
        />
        <BagLink />
      </div>

      <div className="mt-6 grid items-start gap-10 md:grid-cols-2">
        <div className="flex snap-x snap-mandatory gap-3 overflow-x-auto rounded-card md:grid md:grid-cols-2 md:overflow-visible">
          {product.images.map((image, index) => (
            <div
              key={image.url}
              className="relative aspect-[4/5] w-full shrink-0 snap-center overflow-hidden rounded-brand bg-brand-secondary md:first:col-span-2"
            >
              <Image
                src={image.url}
                alt={
                  image.alt ||
                  (index === 0
                    ? product.title
                    : fmt(t.shop.photo, { number: index + 1, title: product.title }))
                }
                fill
                sizes="(min-width: 768px) 560px, 100vw"
                preload={index === 0}
                className="object-cover"
              />
            </div>
          ))}
        </div>

        <div className="md:sticky md:top-24">
          <h1 className="text-4xl">{product.title}</h1>
          <div className="mt-4">
            <BuyBox
              product={{
                handle: product.handle,
                variants: product.variants,
                currency: product.currency,
              }}
            />
          </div>
          {traditions.length > 0 ? (
            <p className="mt-4">
              <span className="font-semibold">{t.shop.goodFor}: </span>
              {traditions.map((item) => fmt(t.shop.padrinoOf, { item })).join(", ")}
            </p>
          ) : null}
          {product.description ? (
            <section className="mt-8 border-t border-brand-border pt-6">
              <h2 className="text-2xl">{t.shop.details}</h2>
              <p className="mt-3 whitespace-pre-line">{product.description}</p>
            </section>
          ) : null}
        </div>
      </div>

      {related.length > 0 ? (
        <section className="mt-20">
          <h2 className="mb-6 text-3xl">{t.shop.related}</h2>
          <ProductGrid products={related} locale={locale} t={t.shop} />
        </section>
      ) : null}

      <JsonLd
        data={{
          "@type": "Product",
          name: product.title,
          description: product.description || undefined,
          image: product.images.map((image) => image.url),
          url,
          category: product.productType ?? undefined,
          offers: product.variants.map((variant) => ({
            "@type": "Offer",
            name: product.variants.length > 1 ? variant.title : undefined,
            sku: variant.id,
            price: (variant.priceCents / 100).toFixed(2),
            priceCurrency: product.currency,
            availability: `https://schema.org/${variant.available ? "InStock" : "OutOfStock"}`,
            url,
          })),
        }}
      />
    </>
  );
}
