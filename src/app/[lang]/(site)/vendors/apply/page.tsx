import type { Metadata } from "next";

import { ApplyForm } from "@/components/vendors/vendor-forms";
import { I18nProvider } from "@/i18n/client";
import { getI18n } from "@/i18n/server";
import { pageMetadata } from "@/lib/seo/metadata";

export async function generateMetadata(): Promise<Metadata> {
  const { locale, t } = await getI18n();
  return pageMetadata({
    locale,
    path: "/vendors/apply",
    title: t.vendors.applyTitle,
    description: t.vendors.applyDescription,
  });
}

export default async function ApplyPage() {
  const { locale, t } = await getI18n();
  return (
    <div className="grid gap-12 lg:grid-cols-[2fr_3fr]">
      <div>
        <h1 className="text-4xl sm:text-5xl">{t.vendors.applyTitle}</h1>
        <p className="mt-4 text-lg text-brand-text-light">{t.vendors.applyIntro}</p>
        <ol className="mt-8 list-decimal space-y-3 pl-5 marker:font-semibold marker:text-brand-primary">
          {t.vendors.applySteps.map((step) => (
            <li key={step} className="pl-2">
              {step}
            </li>
          ))}
        </ol>
      </div>
      <I18nProvider locale={locale} messages={{ vendors: t.vendors }}>
        <ApplyForm />
      </I18nProvider>
    </div>
  );
}
