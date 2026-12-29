import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";

import { Breadcrumbs } from "@/components/site/breadcrumbs";
import { Link } from "@/i18n/client";
import { localePath, type Locale } from "@/i18n/config";
import { fmt } from "@/i18n/define";
import type { Messages } from "@/i18n/messages";
import { getI18n } from "@/i18n/server";
import { absoluteUrl } from "@/lib/env";
import { JsonLd } from "@/lib/seo/json-ld";
import { pageMetadata } from "@/lib/seo/metadata";
import { categoryBySlug, categorySlug, vendorCategories } from "@/lib/vendors/categories";
import { listVendors, MIN_INDEXED_LISTINGS } from "@/lib/vendors/queries";

import { categoryLabel, VendorList } from "./vendor-list";

const cityVendors = cache((cityKey: string, locale: Locale) =>
  listVendors(locale, { cityKey }),
);

async function load(cityKey: string, slug: string | undefined, locale: Locale) {
  const category = slug === undefined ? undefined : categoryBySlug(slug);
  if (slug !== undefined && !category) return null;
  const all = await cityVendors(cityKey, locale);
  const vendors = category ? all.filter((row) => row.category === category.key) : all;
  if (vendors.length === 0) return null;
  // In the order of the catalog, so the filters don't jump around.
  const present = vendorCategories.filter((row) =>
    all.some((vendor) => vendor.category === row.key),
  );
  return {
    category,
    vendors,
    present,
    place: `${all[0].city}, ${all[0].state}`,
    path: `/vendors/${cityKey}${category ? `/${category.slug}` : ""}`,
  };
}

type Loaded = NonNullable<Awaited<ReturnType<typeof load>>>;

function titleOf({ category, place }: Loaded, t: Messages["vendors"]) {
  return category
    ? fmt(t.categoryTitle, { category: categoryLabel(t, category.key), place })
    : fmt(t.cityTitle, { place });
}

export async function directoryMetadata(
  cityKey: string,
  category?: string,
): Promise<Metadata> {
  const { locale, t } = await getI18n();
  const data = await load(cityKey, category, locale);
  if (!data) return {};
  const { place } = data;
  return {
    ...pageMetadata({
      locale,
      path: data.path,
      title: titleOf(data, t.vendors),
      description: data.category
        ? fmt(t.vendors.categoryDescription, {
            category: categoryLabel(t.vendors, data.category.key),
            place,
          })
        : fmt(t.vendors.cityDescription, {
            place,
            categories: data.present
              .slice(0, 4)
              .map((row) => categoryLabel(t.vendors, row.key).toLocaleLowerCase(locale))
              .join(", "),
          }),
    }),
    robots:
      data.vendors.length >= MIN_INDEXED_LISTINGS
        ? undefined
        : { index: false, follow: true },
  };
}

/** A city's vendors, or one category of them. */
export async function DirectoryPage({
  cityKey,
  category,
}: {
  cityKey: string;
  category?: string;
}) {
  const { locale, t } = await getI18n();
  const data = await load(cityKey, category, locale);
  if (!data) notFound();

  const pill = (active: boolean) =>
    `inline-flex min-h-11 items-center rounded-full border px-4 transition-colors ${
      active
        ? "border-brand-primary bg-brand-primary text-white"
        : "border-brand-border hover:border-brand-primary"
    }`;

  return (
    <>
      <Breadcrumbs
        locale={locale}
        trail={[
          { name: t.nav.vendors, path: "/vendors" },
          { name: data.place, path: `/vendors/${cityKey}` },
          ...(data.category
            ? [{ name: categoryLabel(t.vendors, data.category.key), path: data.path }]
            : []),
        ]}
      />
      <h1 className="mt-4 max-w-3xl text-4xl sm:text-5xl">{titleOf(data, t.vendors)}</h1>
      {data.present.length > 1 ? (
        <nav aria-label={t.vendors.category} className="mt-8">
          <ul className="flex flex-wrap gap-2">
            <li>
              <Link
                href={`/vendors/${cityKey}`}
                aria-current={data.category ? undefined : "page"}
                className={pill(!data.category)}
              >
                {t.vendors.all}
              </Link>
            </li>
            {data.present.map((row) => (
              <li key={row.key}>
                <Link
                  href={`/vendors/${cityKey}/${categorySlug(row.key)}`}
                  aria-current={row.key === data.category?.key ? "page" : undefined}
                  className={pill(row.key === data.category?.key)}
                >
                  {categoryLabel(t.vendors, row.key)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      ) : null}
      <div className="mt-10">
        <VendorList vendors={data.vendors} locale={locale} t={t.vendors} />
      </div>
      <JsonLd
        data={{
          "@type": "ItemList",
          itemListElement: data.vendors.map((vendor, index) => ({
            "@type": "ListItem",
            position: index + 1,
            name: vendor.name,
            url: absoluteUrl(localePath(locale, `/vendor/${vendor.slug}`)),
          })),
        }}
      />
    </>
  );
}
