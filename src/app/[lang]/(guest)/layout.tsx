import type { Metadata } from "next";
import type { ReactNode } from "react";

import { LanguageSwitch } from "@/components/site/language-switch";
import { Link } from "@/i18n/client";
import { getI18n } from "@/i18n/server";

/** Everything here is someone's private event, so none of it may be indexed. */
export const metadata: Metadata = {
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export default async function GuestLayout({ children }: { children: ReactNode }) {
  const { t } = await getI18n();
  return (
    <>
      <div className="papel-picado bg-brand-accent" aria-hidden />
      {children}
      <footer className="no-print border-t border-brand-border px-6 py-8 text-center text-sm text-brand-text-light">
        <p>
          {t.nav.guestFooter}{" "}
          <Link
            href="/"
            className="font-semibold text-brand-accent underline underline-offset-4"
          >
            {t.nav.guestFooterLink}
          </Link>
        </p>
        <LanguageSwitch />
      </footer>
    </>
  );
}
