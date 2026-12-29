import type { Metadata } from "next";
import type { ReactNode } from "react";

import { ProductGrid } from "@/components/shop/product-grid";
import { FaqList } from "@/components/site/faq-list";
import { toolCopy } from "@/components/tools/tool-page";
import { button } from "@/components/ui";
import { Link } from "@/i18n/client";
import { localePath } from "@/i18n/config";
import { fmt } from "@/i18n/define";
import type { Messages } from "@/i18n/messages";
import { getI18n } from "@/i18n/server";
import { listArticles } from "@/lib/articles/queries";
import { absoluteUrl } from "@/lib/env";
import { listPublishedQuizzes } from "@/lib/quiz/queries";
import { JsonLd, organizationId } from "@/lib/seo/json-ld";
import { pageMetadata } from "@/lib/seo/metadata";
import { listProducts } from "@/lib/shop/queries";
import { startPath } from "@/lib/site/start";

export const revalidate = 3600;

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

const wrap = "mx-auto w-full max-w-6xl px-6";

function ExampleList({ t }: { t: Messages["home"]["example"] }) {
  return (
    <figure className="overflow-hidden rounded-card bg-brand-primary text-white">
      <div className="papel-picado bg-brand-marigold" aria-hidden />
      <div className="px-6 pt-6 pb-7 sm:px-8">
        <figcaption className="text-sm text-white/80">{t.label}</figcaption>
        <p className="mt-1 font-heading text-3xl">{t.title}</p>
        <ul className="mt-5 divide-y divide-white/20 border-y border-white/20">
          {t.items.map(({ item, name }) => (
            <li key={item} className="flex items-baseline justify-between gap-4 py-3">
              <span className="text-lg">{item}</span>
              {name ? (
                <span className="text-right text-sm text-white/80">
                  {fmt(t.covered, { name })}
                </span>
              ) : (
                <span className="rounded-full bg-white px-3 py-1 text-sm font-semibold whitespace-nowrap text-brand-accent">
                  {t.open}
                </span>
              )}
            </li>
          ))}
        </ul>
        <p className="mt-4 font-semibold">{t.foot}</p>
      </div>
    </figure>
  );
}

function SectionHead({
  title,
  link,
}: {
  title: string;
  link?: { href: string; label: string };
}): ReactNode {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
      <h2 className="text-3xl sm:text-4xl">{title}</h2>
      {link ? (
        <Link href={link.href} className={button.link}>
          {link.label}
        </Link>
      ) : null}
    </div>
  );
}

export default async function HomePage() {
  const { locale, t } = await getI18n();
  const [products, articles, quizzes] = await Promise.all([
    listProducts(locale, { limit: 4 }),
    listArticles(locale),
    listPublishedQuizzes(undefined, locale),
  ]);
  const home = t.home;

  return (
    <main className="flex-1">
      <section
        className={`${wrap} grid items-center gap-12 py-14 sm:py-20 lg:grid-cols-[6fr_5fr] lg:gap-16`}
      >
        <div>
          <h1 className="text-5xl sm:text-6xl">{home.title}</h1>
          <p className="mt-6 max-w-xl text-lg text-brand-text-light">{home.intro}</p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Link href={startPath(locale)} className={button.accent}>
              {home.primary}
            </Link>
            <Link href="/tools/padrino-list" className={button.secondary}>
              {home.secondary}
            </Link>
          </div>
        </div>
        <ExampleList t={home.example} />
      </section>

      <section className="bg-brand-secondary py-16 sm:py-20">
        <div className={wrap}>
          <h2 className="text-3xl sm:text-4xl">{home.howTitle}</h2>
          <ol className="mt-10 grid gap-10 md:grid-cols-3">
            {home.how.map((step, index) => (
              <li key={step.title}>
                <span className="font-heading text-5xl text-brand-accent" aria-hidden>
                  {index + 1}
                </span>
                <h3 className="mt-2 text-2xl">{step.title}</h3>
                <p className="mt-2">{step.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className={`${wrap} grid gap-10 py-16 sm:py-24 lg:grid-cols-[1fr_2fr]`}>
        <div>
          <h2 className="text-3xl sm:text-4xl">{home.allTitle}</h2>
          <p className="mt-3 text-brand-text-light">{home.allIntro}</p>
        </div>
        <dl className="grid gap-x-10 border-t border-brand-border sm:grid-cols-2">
          {home.features.map((feature) => (
            <div key={feature.title} className="border-b border-brand-border py-5">
              <dt className="font-heading text-xl font-semibold">{feature.title}</dt>
              <dd className="mt-1 text-brand-text-light">{feature.body}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="bg-brand-blush py-16 sm:py-20">
        <div className={wrap}>
          <h2 className="text-3xl sm:text-4xl">{home.toolsTitle}</h2>
          <ul className="mt-8 grid gap-8 md:grid-cols-3">
            {Object.entries(toolCopy(t.tools)).map(([slug, tool]) => (
              <li key={slug}>
                <Link href={`/tools/${slug}`} className="group block">
                  <h3 className="text-2xl text-brand-accent-strong underline decoration-brand-accent/40 underline-offset-4 group-hover:decoration-brand-accent">
                    {tool.name}
                  </h3>
                  <p className="mt-2">{tool.card}</p>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {products.length > 0 ? (
        <section className={`${wrap} pt-16 sm:pt-24`}>
          <SectionHead title={home.shopTitle} link={{ href: "/shop", label: home.shopLink }} />
          <div className="mt-8">
            <ProductGrid products={products} locale={locale} t={t.shop} />
          </div>
        </section>
      ) : null}

      {articles.length > 0 ? (
        <section className={`${wrap} pt-16 sm:pt-24`}>
          <SectionHead title={home.guidesTitle} link={{ href: "/guides", label: home.guidesLink }} />
          <ul className="mt-8 grid gap-10 md:grid-cols-3">
            {articles.slice(0, 3).map((article) => (
              <li key={article.slug}>
                <Link href={`/guides/${article.slug}`} className="group block">
                  <h3 className="text-2xl underline-offset-4 group-hover:underline">
                    {article.title}
                  </h3>
                  <p className="mt-2 text-brand-text-light">{article.description}</p>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {quizzes.length > 0 ? (
        <section className={`${wrap} pt-16 sm:pt-24`}>
          <SectionHead title={home.quizzesTitle} />
          <ul className="mt-6 flex flex-wrap gap-3">
            {quizzes.slice(0, 4).map((quiz) => (
              <li key={quiz.slug}>
                <Link href={`/quizzes/${quiz.slug}`} className={button.secondary}>
                  {quiz.title}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <div className="mx-auto w-full max-w-3xl px-6 py-16 sm:py-24">
        <FaqList title={home.faqTitle} faqs={home.faqs} />
        <div className="mt-16 text-center">
          <h2 className="text-4xl">{home.endTitle}</h2>
          <p className="mt-3 text-lg text-brand-text-light">{home.endBody}</p>
          <Link href={startPath(locale)} className={`${button.accent} mt-7`}>
            {home.primary}
          </Link>
        </div>
      </div>

      <JsonLd
        data={{
          "@graph": [
            {
              "@type": "Organization",
              "@id": organizationId(),
              name: "Casa Paris",
              url: absoluteUrl("/"),
              logo: absoluteUrl("/logo.png"),
              description: t.common.siteDescription,
            },
            {
              "@type": "WebSite",
              "@id": `${absoluteUrl("/")}#website`,
              name: "Casa Paris",
              url: absoluteUrl(localePath(locale, "/")),
              inLanguage: locale,
              publisher: { "@id": organizationId() },
            },
          ],
        }}
      />
    </main>
  );
}
