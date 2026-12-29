import type { ReactNode } from "react";

import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { getI18n } from "@/i18n/server";
import { navLinks } from "@/lib/site/nav";

/** The menu depends on what's published, so no page is frozen at build time. */
export const revalidate = 3600;

export default async function SiteLayout({ children }: { children: ReactNode }) {
  const { locale, t } = await getI18n();
  const links = await navLinks(locale, t.nav);

  return (
    <>
      <a
        href="#content"
        className="sr-only z-50 rounded-brand bg-brand-bg px-4 py-2 focus:not-sr-only focus:absolute focus:top-2 focus:left-2"
      >
        {t.nav.skip}
      </a>
      <SiteHeader
        links={links}
        labels={{ menu: t.nav.menu, start: t.nav.startPlanning }}
      />
      <div id="content" className="flex flex-1 flex-col">
        {children}
      </div>
      <SiteFooter t={t.nav} links={links} />
    </>
  );
}
