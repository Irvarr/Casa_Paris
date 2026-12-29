import { Link } from "@/i18n/client";
import { intlLocale, type Locale } from "@/i18n/config";
import { fmt } from "@/i18n/define";
import type { Messages } from "@/i18n/messages";
import type { PublicVendor } from "@/lib/vendors/queries";

type Copy = Messages["vendors"];

export const categoryLabel = (t: Copy, key: string): string =>
  (t.categories as Record<string, string>)[key] ?? key;

export function spokenLanguages(vendor: PublicVendor, t: Copy, locale: Locale): string {
  const names = vendor.languages.map(
    (code) => (t.languages as Record<string, string>)[code] ?? code,
  );
  return fmt(t.speaks, {
    languages: new Intl.ListFormat(intlLocale[locale], { type: "conjunction" }).format(names),
  });
}

export function FeaturedTag({ t }: { t: Copy }) {
  return (
    <span className="rounded-full bg-brand-blush px-3 py-1 text-sm font-semibold text-brand-accent-strong">
      {t.featured}
    </span>
  );
}

export function VendorList({
  vendors,
  locale,
  t,
}: {
  vendors: PublicVendor[];
  locale: Locale;
  t: Copy;
}) {
  return (
    <>
      <ul className="divide-y divide-brand-border border-y border-brand-border">
        {vendors.map((vendor) => (
          <li key={vendor.id}>
            <Link
              href={`/vendor/${vendor.slug}`}
              className="group grid gap-x-10 gap-y-2 py-6 md:grid-cols-[1fr_2fr]"
            >
              <div>
                <h2 className="text-2xl underline-offset-4 group-hover:underline">
                  {vendor.name}
                </h2>
                <p className="mt-1 text-brand-text-light">
                  {categoryLabel(t, vendor.category)}
                </p>
                {vendor.featured ? (
                  <p className="mt-3">
                    <FeaturedTag t={t} />
                  </p>
                ) : null}
              </div>
              <div>
                <p className="line-clamp-3 max-w-prose">{vendor.about}</p>
                <p className="mt-2 text-sm text-brand-text-light">
                  {vendor.city}, {vendor.state} · {spokenLanguages(vendor, t, locale)}
                </p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
      {vendors.some((vendor) => vendor.featured) ? (
        <p className="mt-4 text-sm text-brand-text-light">{t.featuredNote}</p>
      ) : null}
    </>
  );
}
