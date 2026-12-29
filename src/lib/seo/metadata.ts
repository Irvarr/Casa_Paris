import type { Metadata } from "next";

import { locales, localePath, type Locale } from "@/i18n/config";
import { absoluteUrl } from "@/lib/env";

interface PageMetadataInput {
  locale: Locale;
  /** Path without a language prefix. */
  path: string;
  title: string;
  description?: string;
  image?: string;
  /**
   * Path per language when they differ or when a translation may not exist.
   * Omit when the same path exists in every language.
   */
  alternates?: Partial<Record<Locale, string>>;
  type?: "website" | "article";
  /** Path of a Markdown copy, for tools that prefer text. */
  markdownPath?: string;
  /** Skips the "· Casa Paris" suffix for titles that already name the brand. */
  absoluteTitle?: boolean;
}

/** Canonical, hreflang and social tags for a public page. */
export function pageMetadata(input: PageMetadataInput): Metadata {
  const { locale, path, title, description } = input;
  const url = absoluteUrl(localePath(locale, path));

  const paths: Partial<Record<Locale, string>> =
    input.alternates && Object.keys(input.alternates).length > 0
      ? input.alternates
      : input.alternates
        ? { [locale]: path }
        : Object.fromEntries(locales.map((other) => [other, path]));

  const languages: Record<string, string> = {};
  for (const [other, otherPath] of Object.entries(paths)) {
    languages[other] = absoluteUrl(localePath(other as Locale, otherPath));
  }
  languages["x-default"] = languages.en ?? url;

  const image =
    input.image ??
    absoluteUrl(`/api/og/page?title=${encodeURIComponent(title)}&lang=${locale}`);

  return {
    title: input.absoluteTitle ? { absolute: title } : title,
    description,
    alternates: {
      canonical: url,
      languages,
      types: input.markdownPath
        ? { "text/markdown": absoluteUrl(localePath(locale, input.markdownPath)) }
        : undefined,
    },
    openGraph: {
      title,
      description,
      url,
      siteName: "Casa Paris",
      type: input.type ?? "website",
      locale: locale === "es" ? "es_US" : "en_US",
      images: [{ url: image }],
    },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}
