import type { ReactNode } from "react";

import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { getI18n } from "@/i18n/server";

export default async function SiteLayout({ children }: { children: ReactNode }) {
  const { t } = await getI18n();
  const links = [{ href: "/quizzes", label: t.nav.quizzes }];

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
