import { notFound } from "next/navigation";
import { z } from "zod";

import { PreviewBar } from "@/components/admin/preview-bar";
import { ArticleBody } from "@/components/articles/article-body";
import { I18nProvider } from "@/i18n/client";
import { getMessages } from "@/i18n/messages";
import { getArticleDraft } from "@/lib/admin/queries";
import { requireAdmin } from "@/lib/admin/require";
import { articleSchema } from "@/lib/articles/schema";

export default async function ArticlePreview({
  params,
}: PageProps<"/[lang]/admin/content/articles/[id]">) {
  await requireAdmin();
  const { id } = await params;
  const row = z.uuid().safeParse(id).success ? await getArticleDraft(id) : null;
  if (!row) notFound();
  const article = articleSchema.parse(row.draft);
  const t = getMessages(row.locale);

  return (
    <>
      <PreviewBar id={row.id} kind="article" />
      <article lang={row.locale} className="max-w-3xl">
        <h1 className="text-4xl sm:text-5xl">{article.title}</h1>
        <p className="mt-3 text-sm text-brand-text-light">
          Search description: {article.description}
        </p>
        <p className="mt-6 border-l-4 border-brand-marigold pl-5 text-xl leading-relaxed">
          {article.answer}
        </p>
        <I18nProvider locale={row.locale} messages={{ common: t.common }}>
          <div className="mt-8">
            <ArticleBody blocks={article.blocks} locale={row.locale} t={t} />
          </div>
        </I18nProvider>
        {article.faqs.length > 0 ? (
          <dl className="mt-12 grid gap-6">
            {article.faqs.map((faq) => (
              <div key={faq.q}>
                <dt className="text-lg font-semibold">{faq.q}</dt>
                <dd className="mt-1">{faq.a}</dd>
              </div>
            ))}
          </dl>
        ) : null}
        {article.sources.length > 0 ? (
          <ul className="mt-10 list-disc pl-5 text-sm">
            {article.sources.map((source) => (
              <li key={source.url}>
                <a href={source.url} rel="noopener" className="underline">
                  {source.title}
                </a>
              </li>
            ))}
          </ul>
        ) : null}
      </article>
    </>
  );
}
