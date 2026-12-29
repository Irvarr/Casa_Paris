import type { Metadata } from "next";

import { toolCopy } from "@/components/tools/tool-page";
import { Link } from "@/i18n/client";
import { getI18n } from "@/i18n/server";
import { pageMetadata } from "@/lib/seo/metadata";

export async function generateMetadata(): Promise<Metadata> {
  const { locale, t } = await getI18n();
  return pageMetadata({
    locale,
    path: "/tools",
    title: t.tools.hubTitle,
    description: t.tools.hubDescription,
  });
}

export default async function ToolsPage() {
  const { t } = await getI18n();
  return (
    <main className="mx-auto w-full max-w-6xl px-6 py-14 sm:py-20">
      <h1 className="text-4xl sm:text-5xl">{t.tools.hubTitle}</h1>
      <p className="mt-4 max-w-2xl text-lg text-brand-text-light">{t.tools.hubIntro}</p>
      <ul className="mt-12 divide-y divide-brand-border border-y border-brand-border">
        {Object.entries(toolCopy(t.tools)).map(([slug, tool]) => (
          <li key={slug}>
            <Link
              href={`/tools/${slug}`}
              className="group grid gap-2 py-8 sm:grid-cols-[2fr_3fr_auto] sm:items-center sm:gap-8"
            >
              <h2 className="text-3xl text-brand-primary">{tool.name}</h2>
              <p className="text-lg text-brand-text-light">{tool.card}</p>
              <span className="font-semibold text-brand-accent underline-offset-4 group-hover:underline">
                {t.tools.open} <span aria-hidden>→</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
