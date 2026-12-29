export const locales = ["en", "es"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "en";

/** Set by the proxy so Server Actions, which can't read route params, know the language. */
export const LOCALE_HEADER = "x-casa-locale";

/** BCP 47 tags for Intl formatting. US Spanish, since that's who we serve. */
export const intlLocale: Record<Locale, string> = {
  en: "en-US",
  es: "es-US",
};

export function isLocale(value: unknown): value is Locale {
  return typeof value === "string" && (locales as readonly string[]).includes(value);
}

export function toLocale(value: unknown): Locale {
  return isLocale(value) ? value : defaultLocale;
}

/**
 * English lives at the root and Spanish under `/es`, so existing links and the
 * shortest URLs stay English.
 */
export function localePath(locale: Locale, path: string): string {
  if (!path.startsWith("/")) return path;
  if (locale === defaultLocale) return path;
  return path === "/" ? `/${locale}` : `/${locale}${path}`;
}

/** The same page without its language prefix. */
export function stripLocale(pathname: string): string {
  const match = pathname.match(/^\/(en|es)(?=\/|$)/);
  if (!match) return pathname || "/";
  return pathname.slice(match[0].length) || "/";
}
