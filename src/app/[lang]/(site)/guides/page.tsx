import type { Metadata } from "next";

import { Link } from "@/i18n/client";
import { getI18n } from "@/i18n/server";
import { hasArticles, listArticles } from "@/lib/articles/queries";
import { topics } from "@/lib/articles/schema";
import { pageMetadata } from "@/lib/seo/metadata";

/** Publishing revalidates this directly; the timer is a safety net. */
export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const { locale, t } = await getI18n();
  return {
    ...pageMetadata({
      locale,
      path: "/guides",
      title: t.guides.title,
      description: t.guides.description,
    }),
    robots: (await hasArticles(locale)) ? undefined : { index: false },
  };
}

export default async function GuidesPage() {
  const { locale, t } = await getI18n();
  const articles = await listArticles(locale);

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-14 sm:py-20">
      <h1 className="text-4xl sm:text-5xl">{t.guides.title}</h1>
      <p className="mt-4 max-w-2xl text-lg text-brand-text-light">{t.guides.intro}</p>

      {articles.length === 0 ? (
        <p className="mt-10 text-lg">{t.guides.empty}</p>
      ) : (
        topics.map((topic) => {
          const inTopic = articles.filter((article) => article.topic === topic);
          if (inTopic.length === 0) return null;
          return (
            <section
              key={topic}
              className="mt-14 grid gap-4 border-t border-brand-border pt-8 lg:grid-cols-[1fr_3fr]"
            >
              <h2 className="text-3xl text-brand-primary">{t.guides.topics[topic]}</h2>
              <ul className="grid gap-x-10 gap-y-8 sm:grid-cols-2">
                {inTopic.map((article) => (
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
          );
        })
      )}
    </main>
  );
}
