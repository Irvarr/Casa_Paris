import type { Metadata } from "next";

import { button } from "@/components/ui";
import { Link } from "@/i18n/client";
import { getI18n } from "@/i18n/server";
import { pageMetadata } from "@/lib/seo/metadata";

export async function generateMetadata(): Promise<Metadata> {
  const { locale, t } = await getI18n();
  return pageMetadata({
    locale,
    path: "/",
    title: t.common.siteTitle,
    description: t.common.siteDescription,
    absoluteTitle: true,
  });
}

export default async function HomePage() {
  const { t } = await getI18n();
  return (
    <main className="flex-1">
      <section className="mx-auto max-w-3xl px-6 py-24">
        <h1 className="text-5xl sm:text-6xl">{t.home.title}</h1>
        <p className="mt-6 text-lg text-brand-text-light">{t.home.intro}</p>
        <div className="mt-10 flex flex-wrap gap-3">
          <Link href="/dashboard" className={button.accent}>
            {t.home.primary}
          </Link>
          <Link href="/quizzes" className={button.secondary}>
            {t.home.secondary}
          </Link>
        </div>
      </section>
    </main>
  );
}
