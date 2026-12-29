import type { Metadata } from "next";

import { PlanningTimeline } from "@/components/tools/planning-timeline";
import { ToolPage, toolCopy } from "@/components/tools/tool-page";
import { getI18n } from "@/i18n/server";
import { timelineStages } from "@/lib/planning/timeline";
import { pageMetadata } from "@/lib/seo/metadata";

export async function generateMetadata(): Promise<Metadata> {
  const { locale, t } = await getI18n();
  const { title, description } = toolCopy(t.tools)["planning-timeline"];
  return pageMetadata({ locale, path: "/tools/planning-timeline", title, description });
}

export default async function Page() {
  const { locale, t } = await getI18n();
  return (
    <ToolPage slug="planning-timeline" locale={locale} t={t}>
      <PlanningTimeline
        stages={{
          quinceanera: timelineStages("quinceanera", locale),
          wedding: timelineStages("wedding", locale),
        }}
      />
    </ToolPage>
  );
}
