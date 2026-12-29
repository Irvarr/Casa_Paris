import { Link } from "@/i18n/client";
import type { Locale } from "@/i18n/config";
import { breadcrumbJsonLd, JsonLd } from "@/lib/seo/json-ld";

/** Visible trail plus its structured data. The last step is the current page. */
export function Breadcrumbs({
  locale,
  trail,
}: {
  locale: Locale;
  trail: { name: string; path: string }[];
}) {
  return (
    <>
      <nav aria-label="Breadcrumb" className="no-print">
        <ol className="flex flex-wrap items-center gap-x-2 text-sm text-brand-text-light">
          {trail.slice(0, -1).map((step) => (
            <li key={step.path} className="flex items-center gap-2">
              <Link
                href={step.path}
                className="inline-flex min-h-8 items-center underline-offset-4 hover:underline"
              >
                {step.name}
              </Link>
              <span aria-hidden>/</span>
            </li>
          ))}
          <li aria-current="page">{trail[trail.length - 1].name}</li>
        </ol>
      </nav>
      <JsonLd data={breadcrumbJsonLd(locale, trail)} />
    </>
  );
}
