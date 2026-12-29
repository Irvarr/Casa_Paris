"use client";

import NextLink from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

import { useLocale } from "@/i18n/client";
import { localePath, stripLocale, type Locale } from "@/i18n/config";

/**
 * Links to the current page in the other language. A page whose translation
 * lives at a different address says so through its hreflang tag, which this
 * follows rather than guessing.
 */
export function LanguageSwitch() {
  const locale = useLocale();
  const pathname = usePathname();
  const other: Locale = locale === "en" ? "es" : "en";
  const fallback = localePath(other, stripLocale(pathname));
  const [declared, setDeclared] = useState<{ at: string; path: string } | null>(null);

  useEffect(() => {
    const links = document.querySelectorAll<HTMLLinkElement>(
      'link[rel="alternate"][hreflang]',
    );
    if (links.length === 0) {
      // Keeps a guest's own token when an event page switches language.
      const { search } = window.location;
      // eslint-disable-next-line react-hooks/set-state-in-effect -- the query and hreflang tags exist only in the browser.
      if (search) setDeclared({ at: pathname, path: fallback + search });
      return;
    }
    const match = [...links].find((link) => link.hreflang === other);
    const path = match
      ? new URL(match.href).pathname
      : localePath(other, `/${stripLocale(pathname).split("/")[1] ?? ""}`);
    setDeclared({ at: pathname, path });
  }, [pathname, other, fallback]);

  return (
    <NextLink
      href={declared?.at === pathname ? declared.path : fallback}
      hrefLang={other}
      lang={other}
      className="inline-flex min-h-10 items-center rounded-full px-3 text-sm text-brand-text-light transition-colors hover:bg-brand-secondary hover:text-brand-text"
    >
      {other === "es" ? "Español" : "English"}
    </NextLink>
  );
}
