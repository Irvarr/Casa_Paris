import type { Metadata } from "next";

import { BudgetCalculator } from "@/components/tools/budget-calculator";
import { ToolPage, toolCopy } from "@/components/tools/tool-page";
import { getI18n } from "@/i18n/server";
import { pageMetadata } from "@/lib/seo/metadata";

export async function generateMetadata(): Promise<Metadata> {
  const { locale, t } = await getI18n();
  const { title, description } = toolCopy(t.tools)["budget-calculator"];
  return pageMetadata({ locale, path: "/tools/budget-calculator", title, description });
}

export default async function Page() {
  const { locale, t } = await getI18n();
  return (
    <ToolPage slug="budget-calculator" locale={locale} t={t}>
      <BudgetCalculator />
    </ToolPage>
  );
}
