import type { ReactNode } from "react";

import { I18nProvider } from "@/i18n/client";
import { getI18n } from "@/i18n/server";

export default async function ShopLayout({ children }: { children: ReactNode }) {
  const { locale, t } = await getI18n();
  return (
    <I18nProvider locale={locale} messages={{ shop: t.shop }}>
      <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-10 sm:py-14">
        {children}
      </main>
    </I18nProvider>
  );
}
