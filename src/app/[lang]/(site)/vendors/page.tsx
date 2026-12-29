import type { Metadata } from "next";

import { button } from "@/components/ui";
import { Link } from "@/i18n/client";
import { plural } from "@/i18n/define";
import { getI18n } from "@/i18n/server";
import { pageMetadata } from "@/lib/seo/metadata";
import { hasVendors, listPlaces } from "@/lib/vendors/queries";

export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const { locale, t } = await getI18n();
  return {
    ...pageMetadata({
      locale,
      path: "/vendors",
      title: t.vendors.title,
      description: t.vendors.description,
    }),
    robots: (await hasVendors()) ? undefined : { index: false },
  };
}

export default async function VendorsPage() {
  const { locale, t } = await getI18n();
  const places = await listPlaces();

  if (places.length === 0) {
    return (
      <div className="max-w-xl py-10">
        <h1 className="text-4xl sm:text-5xl">{t.vendors.soonTitle}</h1>
        <p className="mt-4 text-lg text-brand-text-light">{t.vendors.soonBody}</p>
        <Link href="/vendors/apply" className={`${button.primary} mt-8`}>
          {t.nav.vendorApply}
        </Link>
      </div>
    );
  }

  const cities = [...Map.groupBy(places, (place) => place.cityKey).values()].map(
    (rows) => ({
      ...rows[0],
      total: rows.reduce((sum, row) => sum + row.count, 0),
    }),
  );

  return (
    <>
      <h1 className="max-w-3xl text-4xl sm:text-5xl">{t.vendors.title}</h1>
      <p className="mt-4 max-w-2xl text-lg text-brand-text-light">{t.vendors.intro}</p>
      <h2 className="mt-12 text-2xl">{t.vendors.byCity}</h2>
      <ul className="mt-4 grid gap-x-10 border-t border-brand-border sm:grid-cols-2 lg:grid-cols-3">
        {cities.map((city) => (
          <li key={city.cityKey} className="border-b border-brand-border">
            <Link
              href={`/vendors/${city.cityKey}`}
              className="group flex min-h-16 items-center justify-between gap-4"
            >
              <span className="text-lg font-semibold underline-offset-4 group-hover:underline">
                {city.city}, {city.state}
              </span>
              <span className="text-brand-text-light">
                {plural(locale, t.vendors.count, city.total)}
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <p className="mt-12">
        <Link href="/vendors/apply" className={button.link}>
          {t.nav.vendorApply}
        </Link>
      </p>
    </>
  );
}
