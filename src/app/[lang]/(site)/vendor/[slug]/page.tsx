import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";

import { Breadcrumbs } from "@/components/site/breadcrumbs";
import { button } from "@/components/ui";
import { InquiryForm } from "@/components/vendors/vendor-forms";
import {
  categoryLabel,
  FeaturedTag,
  spokenLanguages,
} from "@/components/vendors/vendor-list";
import { I18nProvider } from "@/i18n/client";
import { localePath } from "@/i18n/config";
import { fmt } from "@/i18n/define";
import { getI18n } from "@/i18n/server";
import { absoluteUrl } from "@/lib/env";
import { JsonLd } from "@/lib/seo/json-ld";
import { pageMetadata } from "@/lib/seo/metadata";
import { categorySlug } from "@/lib/vendors/categories";
import { getVendor } from "@/lib/vendors/queries";

export const revalidate = 3600;
export const generateStaticParams = () => [];

type Props = PageProps<"/[lang]/vendor/[slug]">;
const findVendor = cache(getVendor);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, t } = await getI18n();
  const vendor = await findVendor((await params).slug, locale);
  if (!vendor) return {};
  return pageMetadata({
    locale,
    path: `/vendor/${vendor.slug}`,
    title: `${vendor.name}: ${fmt(t.vendors.categoryTitle, {
      category: categoryLabel(t.vendors, vendor.category),
      place: `${vendor.city}, ${vendor.state}`,
    })}`,
    description: vendor.about.replace(/\s+/g, " ").slice(0, 160),
  });
}

export default async function VendorPage({ params }: Props) {
  const { locale, t } = await getI18n();
  const vendor = await findVendor((await params).slug, locale);
  if (!vendor) notFound();

  const copy = t.vendors;
  const category = categoryLabel(copy, vendor.category);
  const place = `${vendor.city}, ${vendor.state}`;
  const path = `/vendor/${vendor.slug}`;
  const instagramUrl = vendor.instagram
    ? `https://www.instagram.com/${vendor.instagram}/`
    : null;
  // Paid spots have to be marked as sponsored for search engines.
  const rel = vendor.featured ? "sponsored noopener" : "nofollow noopener";

  return (
    <>
      <Breadcrumbs
        locale={locale}
        trail={[
          { name: t.nav.vendors, path: "/vendors" },
          { name: place, path: `/vendors/${vendor.cityKey}` },
          {
            name: category,
            path: `/vendors/${vendor.cityKey}/${categorySlug(vendor.category)}`,
          },
          { name: vendor.name, path },
        ]}
      />
      <div className="mt-6 grid gap-12 lg:grid-cols-[3fr_2fr]">
        <div>
          <h1 className="text-4xl sm:text-5xl">{vendor.name}</h1>
          <p className="mt-3 text-lg text-brand-text-light">
            {category} · {place}
          </p>
          {vendor.featured ? (
            <p className="mt-4">
              <FeaturedTag t={copy} />
            </p>
          ) : null}
          <p className="mt-8 max-w-prose text-lg whitespace-pre-line">{vendor.about}</p>
          <dl className="mt-8 grid gap-2">
            <dt className="sr-only">{copy.languagesField}</dt>
            <dd>{spokenLanguages(vendor, copy, locale)}</dd>
            <div className="flex flex-wrap gap-x-2">
              <dt>{copy.works}:</dt>
              <dd>
                {vendor.eventTypes
                  .map((key) => (copy.events as Record<string, string>)[key] ?? key)
                  .join(", ")}
              </dd>
            </div>
          </dl>
          <div className="mt-8 flex flex-wrap gap-3">
            {vendor.phone ? (
              <a href={`tel:${vendor.phone.replace(/[^\d+]/g, "")}`} className={button.secondary}>
                {fmt(copy.call, { phone: vendor.phone })}
              </a>
            ) : null}
            {vendor.website ? (
              <a href={vendor.website} target="_blank" rel={rel} className={button.secondary}>
                {copy.website}
              </a>
            ) : null}
            {instagramUrl ? (
              <a href={instagramUrl} target="_blank" rel={rel} className={button.secondary}>
                @{vendor.instagram}
              </a>
            ) : null}
          </div>
        </div>
        <section className="rounded-card border border-brand-border bg-brand-surface p-6 sm:p-8">
          <h2 className="text-2xl">{fmt(copy.inquiryTitle, { name: vendor.name })}</h2>
          <p className="mt-2 mb-6 text-brand-text-light">{copy.inquiryIntro}</p>
          <I18nProvider locale={locale} messages={{ vendors: copy }}>
            <InquiryForm vendorId={vendor.id} name={vendor.name} />
          </I18nProvider>
        </section>
      </div>
      <JsonLd
        data={{
          "@type": "LocalBusiness",
          name: vendor.name,
          description: vendor.about,
          url: absoluteUrl(localePath(locale, path)),
          address: {
            "@type": "PostalAddress",
            addressLocality: vendor.city,
            addressRegion: vendor.state,
            addressCountry: "US",
          },
          ...(vendor.phone && { telephone: vendor.phone }),
          knowsLanguage: vendor.languages,
          sameAs: [vendor.website, instagramUrl].filter(Boolean),
        }}
      />
    </>
  );
}
