import type { Metadata } from "next";

import { PadrinoListBuilder } from "@/components/tools/padrino-list-builder";
import { ToolPage, toolCopy } from "@/components/tools/tool-page";
import { getI18n } from "@/i18n/server";
import { sponsorships } from "@/lib/planning/sponsorships";
import { pageMetadata } from "@/lib/seo/metadata";

export async function generateMetadata(): Promise<Metadata> {
  const { locale, t } = await getI18n();
  const { title, description } = toolCopy(t.tools)["padrino-list"];
  return pageMetadata({ locale, path: "/tools/padrino-list", title, description });
}

export default async function Page() {
  const { locale, t } = await getI18n();
  const choices = (eventType: "quinceanera" | "wedding") =>
    sponsorships
      .filter((row) => row.eventType === eventType)
      .map((row) => ({
        key: row.key,
        label: locale === "es" ? row.labelEs : row.label,
        about: row.about[locale],
      }));

  return (
    <ToolPage slug="padrino-list" locale={locale} t={t}>
      <PadrinoListBuilder
        choices={{ quinceanera: choices("quinceanera"), wedding: choices("wedding") }}
      />
    </ToolPage>
  );
}
