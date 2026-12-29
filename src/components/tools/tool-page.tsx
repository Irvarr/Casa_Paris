import type { ReactNode } from "react";

import { Breadcrumbs } from "@/components/site/breadcrumbs";
import { FaqList } from "@/components/site/faq-list";
import { I18nProvider, Link } from "@/i18n/client";
import type { Locale } from "@/i18n/config";
import type { Messages } from "@/i18n/messages";
import { localePath } from "@/i18n/config";
import { absoluteUrl } from "@/lib/env";
import { toolFaqs } from "@/lib/planning/faqs";
import { JsonLd, organizationId } from "@/lib/seo/json-ld";

export type ToolSlug = keyof typeof toolFaqs;

export function toolCopy(t: Messages["tools"]) {
  return {
    "padrino-list": {
      name: t.padrinoName,
      card: t.padrinoCard,
      title: t.padrinoTitle,
      intro: t.padrinoIntro,
      description: t.padrinoDescription,
    },
    "budget-calculator": {
      name: t.budgetName,
      card: t.budgetCard,
      title: t.budgetTitle,
      intro: t.budgetIntro,
      description: t.budgetDescription,
    },
    "planning-timeline": {
      name: t.timelineName,
      card: t.timelineCard,
      title: t.timelineTitle,
      intro: t.timelineIntro,
      description: t.timelineDescription,
    },
  } satisfies Record<ToolSlug, object>;
}

export function ToolPage({
  slug,
  locale,
  t,
  children,
}: {
  slug: ToolSlug;
  locale: Locale;
  t: Messages;
  children: ReactNode;
}) {
  const copy = toolCopy(t.tools);
  const tool = copy[slug];
  const others = (Object.keys(copy) as ToolSlug[]).filter((other) => other !== slug);

  return (
    <I18nProvider locale={locale} messages={{ tools: t.tools }}>
      <main className="mx-auto w-full max-w-6xl px-6 py-10 sm:py-14">
        <Breadcrumbs
          locale={locale}
          trail={[
            { name: t.tools.hubTitle, path: "/tools" },
            { name: tool.name, path: `/tools/${slug}` },
          ]}
        />
        <h1 className="mt-4 max-w-3xl text-4xl sm:text-5xl">{tool.title}</h1>
        <p className="mt-4 max-w-2xl text-lg text-brand-text-light">{tool.intro}</p>
        <div className="mt-10">{children}</div>

        <div className="no-print mt-20 max-w-3xl">
          <FaqList title={t.tools.questions} faqs={toolFaqs[slug][locale]} />
          <h2 className="mt-14 text-3xl">{t.tools.moreTools}</h2>
          <ul className="mt-4 flex flex-col gap-4">
            {others.map((other) => (
              <li key={other}>
                <Link
                  href={`/tools/${other}`}
                  className="text-lg font-semibold text-brand-accent underline decoration-brand-accent/40 underline-offset-4 hover:decoration-brand-accent"
                >
                  {copy[other].name}
                </Link>
                <p className="text-brand-text-light">{copy[other].card}</p>
              </li>
            ))}
          </ul>
        </div>
      </main>
      <JsonLd
        data={{
          "@type": "WebApplication",
          name: tool.name,
          description: tool.description,
          url: absoluteUrl(localePath(locale, `/tools/${slug}`)),
          applicationCategory: "LifestyleApplication",
          operatingSystem: "Web",
          inLanguage: locale,
          isAccessibleForFree: true,
          offers: { "@type": "Offer", price: 0, priceCurrency: "USD" },
          publisher: { "@id": organizationId() },
        }}
      />
    </I18nProvider>
  );
}
