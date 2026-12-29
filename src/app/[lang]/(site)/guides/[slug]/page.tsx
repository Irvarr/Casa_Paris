import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { cache } from "react";

import { ArticleBody, headingId } from "@/components/articles/article-body";
import { Breadcrumbs } from "@/components/site/breadcrumbs";
import { FaqList } from "@/components/site/faq-list";
import { button } from "@/components/ui";
import { Link } from "@/i18n/client";
import { localePath, type Locale } from "@/i18n/config";
import { fmt } from "@/i18n/define";
import { formatDate } from "@/i18n/format";
import { getI18n } from "@/i18n/server";
import { getArticle, listArticles, type LiveArticle } from "@/lib/articles/queries";
import { absoluteUrl } from "@/lib/env";
import { JsonLd, organizationId } from "@/lib/seo/json-ld";
import { pageMetadata } from "@/lib/seo/metadata";
import { startPath } from "@/lib/site/start";

export const revalidate = 3600;

export async function generateStaticParams({
  params,
}: {
  params: { lang: string };
}) {
  const articles = await listArticles(params.lang === "es" ? "es" : "en");
  return articles.map((article) => ({ slug: article.slug }));
}

const find = cache(getArticle);
const inLocale = (rows: LiveArticle[], locale: Locale) =>
  rows.find((row) => row.locale === locale) ?? null;

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/guides/[slug]">): Promise<Metadata> {
  const { locale } = await getI18n();
  const { slug } = await params;
  const found = inLocale(await find(slug), locale);
  if (!found) return {};
  const metadata = pageMetadata({
    locale,
    path: `/guides/${slug}`,
    title: found.title,
    description: found.description,
    type: "article",
    markdownPath: `/guides/${slug}.md`,
    alternates: Object.fromEntries(
      found.translations.map((other) => [other.locale, `/guides/${other.slug}`]),
    ),
  });
  return {
    ...metadata,
    openGraph: {
      ...metadata.openGraph,
      type: "article",
      publishedTime: found.publishedAt.toISOString(),
      modifiedTime: found.updatedAt.toISOString(),
    },
  };
}

export default async function GuidePage({
  params,
}: PageProps<"/[lang]/guides/[slug]">) {
  const { locale, t } = await getI18n();
  const { slug } = await params;
  const rows = await find(slug);
  const found = inLocale(rows, locale);
  if (!found) {
    // One address per guide: a Spanish guide under an English URL moves to /es.
    if (rows[0]) permanentRedirect(localePath(rows[0].locale, `/guides/${slug}`));
    notFound();
  }

  const { article } = found;
  const url = absoluteUrl(localePath(locale, `/guides/${slug}`));
  const headings = article.blocks.flatMap((block) =>
    block.type === "heading" && block.level === 2 ? [block.text] : [],
  );
  const others = (await listArticles(locale)).filter((other) => other.slug !== slug);
  const chosen = others.filter((other) => article.related.includes(other.translationKey));
  const related = [
    ...chosen,
    ...others.filter((other) => other.topic === found.topic && !chosen.includes(other)),
  ].slice(0, 3);

  return (
    <main className="mx-auto w-full max-w-6xl px-6 py-10 sm:py-14">
      <Breadcrumbs
        locale={locale}
        trail={[
          { name: t.guides.title, path: "/guides" },
          { name: found.title, path: `/guides/${slug}` },
        ]}
      />

      <div className="mt-4 grid grid-cols-[minmax(0,1fr)] items-start gap-12 lg:grid-cols-[minmax(0,1fr)_15rem]">
        <article className="max-w-3xl">
          <h1 className="text-4xl sm:text-5xl">{found.title}</h1>
          <p className="mt-3 text-sm text-brand-text-light">
            <time dateTime={found.updatedAt.toISOString().slice(0, 10)}>
              {fmt(t.guides.updated, {
                date:
                  formatDate(found.updatedAt.toISOString().slice(0, 10), locale) ?? "",
              })}
            </time>
          </p>
          <p className="mt-6 border-l-4 border-brand-marigold pl-5 text-xl leading-relaxed">
            {article.answer}
          </p>
          <div className="mt-8">
            <ArticleBody blocks={article.blocks} locale={locale} t={t} />
          </div>
          {article.faqs.length > 0 ? (
            <div className="mt-14">
              <FaqList title={t.guides.faqs} faqs={article.faqs} />
            </div>
          ) : null}
          {article.sources.length > 0 ? (
            <section className="mt-12 text-sm">
              <h2 className="text-xl">{t.guides.sources}</h2>
              <ul className="mt-2 list-disc pl-5">
                {article.sources.map((source) => (
                  <li key={source.url}>
                    <a href={source.url} rel="noopener" className="underline">
                      {source.title}
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </article>

        {headings.length > 2 ? (
          <nav
            aria-label={t.guides.onThisPage}
            className="no-print sticky top-24 hidden text-sm lg:block"
          >
            <p className="font-semibold">{t.guides.onThisPage}</p>
            <ul className="mt-2 border-l border-brand-border">
              {headings.map((heading) => (
                <li key={heading}>
                  <a
                    href={`#${headingId(heading)}`}
                    className="block py-1.5 pl-4 text-brand-text-light hover:text-brand-text"
                  >
                    {heading}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        ) : null}
      </div>

      <section className="no-print mt-16 rounded-card bg-brand-primary p-8 text-white sm:p-10">
        <h2 className="text-3xl">{t.guides.ctaTitle}</h2>
        <p className="mt-2 max-w-xl text-white/85">{t.guides.ctaBody}</p>
        <Link
          href={startPath(locale, found.eventType === "wedding" ? "wedding" : undefined)}
          className={`${button.accent} mt-6`}
        >
          {t.nav.startPlanning}
        </Link>
      </section>

      {related.length > 0 ? (
        <section className="no-print mt-16">
          <h2 className="text-3xl">{t.guides.related}</h2>
          <ul className="mt-6 grid gap-8 sm:grid-cols-3">
            {related.map((other) => (
              <li key={other.slug}>
                <Link href={`/guides/${other.slug}`} className="group block">
                  <h3 className="text-xl underline-offset-4 group-hover:underline">
                    {other.title}
                  </h3>
                  <p className="mt-2 text-brand-text-light">{other.description}</p>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <JsonLd
        data={{
          "@type": "Article",
          headline: found.title,
          description: found.description,
          abstract: article.answer,
          inLanguage: locale,
          datePublished: found.publishedAt.toISOString(),
          dateModified: found.updatedAt.toISOString(),
          mainEntityOfPage: url,
          image: absoluteUrl(
            `/api/og/page?title=${encodeURIComponent(found.title)}&lang=${locale}`,
          ),
          author: { "@id": organizationId() },
          publisher: { "@id": organizationId() },
          citation: article.sources.length
            ? article.sources.map((source) => source.url)
            : undefined,
        }}
      />
    </main>
  );
}
