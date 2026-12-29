import { NextResponse, type NextRequest } from "next/server";

import { defaultLocale, isLocale, LOCALE_HEADER } from "@/i18n/config";

/**
 * Maps public URLs onto `app/[lang]`. English has no prefix, so `/quizzes`
 * renders `/en/quizzes`; `/en/...` redirects so each page has one address.
 *
 * Visitors are never redirected by browser language: search crawlers send no
 * preference, and a link shared in Spanish should open in Spanish for everyone.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const first = pathname.split("/")[1];
  const url = request.nextUrl.clone();

  if (first === defaultLocale) {
    // One slash only: "//example.com" would redirect to another site.
    url.pathname = `/${pathname.slice(defaultLocale.length + 1).replace(/^\/+/, "")}`;
    return NextResponse.redirect(url, 308);
  }

  const locale = isLocale(first) ? first : defaultLocale;
  const headers = new Headers(request.headers);
  headers.set(LOCALE_HEADER, locale);

  if (locale !== defaultLocale) {
    return NextResponse.next({ request: { headers } });
  }

  url.pathname = `/${defaultLocale}${pathname === "/" ? "" : pathname}`;
  return NextResponse.rewrite(url, { request: { headers } });
}

export const config = {
  // Skips API routes, Next internals and anything with a file extension (sitemap.xml, llms.txt, images).
  matcher: ["/((?!api/|_next/|.*\\.).*)"],
};
