import type { Metadata } from "next";
import type { ReactNode } from "react";

import { LanguageSwitch } from "@/components/site/language-switch";
import { button } from "@/components/ui";
import { I18nProvider, Link } from "@/i18n/client";
import { logoutAction } from "@/lib/auth/actions";
import { requireUser } from "@/lib/auth/require";

export const metadata: Metadata = { robots: { index: false, follow: false } };

/**
 * The auth boundary for everything under /dashboard, plus the messages its
 * client components need.
 */
export default async function DashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  const { user, locale, t } = await requireUser();

  return (
    <I18nProvider
      locale={locale}
      messages={{
        party: t.party,
        court: t.court,
        guests: t.guests,
        checklist: t.checklist,
      }}
    >
      <div className="flex min-h-dvh flex-col">
        <header className="no-print border-b border-brand-border bg-brand-bg">
          <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-6 py-3">
            <Link href="/dashboard" className="font-heading text-2xl text-brand-primary">
              Casa Paris
            </Link>
            <div className="flex items-center gap-1 text-sm">
              <span className="hidden px-3 text-brand-text-light sm:inline">
                {user.email}
              </span>
              <LanguageSwitch />
              <form action={logoutAction}>
                <button type="submit" className={button.quiet}>
                  {t.auth.signOut}
                </button>
              </form>
            </div>
          </div>
        </header>
        <div className="flex-1">{children}</div>
      </div>
    </I18nProvider>
  );
}
