import { localePath, locales, type Locale } from "@/i18n/config";
import { hasArticles, listArticles } from "@/lib/articles/queries";
import { toolFaqs } from "@/lib/planning/faqs";
import { listPublishedQuizzes } from "@/lib/quiz/queries";
import { listCollections, listProducts } from "@/lib/shop/queries";

export interface PublicPage {
  /** Path per language it exists in, without the prefix. */
  paths: Partial<Record<Locale, string>>;
  updatedAt?: Date;
}

const everywhere = (path: string): PublicPage => ({ paths: { en: path, es: path } });

/** Every page search engines should know about. Empty sections are left out. */
export async function publicPages(): Promise<PublicPage[]> {
  const [products, collections, articles, enQuizzes, esQuizzes, enGuides, esGuides] =
    await Promise.all([
      listProducts("en", { limit: 5000 }),
      listCollections("en"),
      listArticles(),
      listPublishedQuizzes(undefined, "en"),
      listPublishedQuizzes(undefined, "es"),
      hasArticles("en"),
      hasArticles("es"),
    ]);

  const hub = (path: string, en: boolean, es: boolean): PublicPage[] =>
    en || es
      ? [{ paths: { ...(en && { en: path }), ...(es && { es: path }) } }]
      : [];

  const guides = new Map<string, PublicPage>();
  for (const article of articles) {
    const page = guides.get(article.translationKey) ?? { paths: {} };
    page.paths[article.locale] = `/guides/${article.slug}`;
    if (!page.updatedAt || article.updatedAt > page.updatedAt) {
      page.updatedAt = article.updatedAt;
    }
    guides.set(article.translationKey, page);
  }

  const quizzes = new Map<string, PublicPage>();
  for (const [locale, list] of [["en", enQuizzes], ["es", esQuizzes]] as const) {
    for (const quiz of list) {
      const key = quiz.translationKey ?? `${locale}:${quiz.slug}`;
      const page = quizzes.get(key) ?? { paths: {} };
      page.paths[locale] = `/quizzes/${quiz.slug}`;
      quizzes.set(key, page);
    }
  }

  return [
    everywhere("/"),
    everywhere("/tools"),
    ...Object.keys(toolFaqs).map((slug) => everywhere(`/tools/${slug}`)),
    ...hub("/guides", enGuides, esGuides),
    ...guides.values(),
    ...hub("/quizzes", enQuizzes.length > 0, esQuizzes.length > 0),
    ...quizzes.values(),
    ...(products.length > 0 ? [everywhere("/shop")] : []),
    ...collections.map((row) => everywhere(`/shop/collections/${row.handle}`)),
    ...products.map((row) => everywhere(`/shop/products/${row.handle}`)),
  ];
}

export function pageUrls(page: PublicPage): { locale: Locale; path: string }[] {
  return locales.flatMap((locale) => {
    const path = page.paths[locale];
    return path ? [{ locale, path: localePath(locale, path) }] : [];
  });
}
