import { locales, localePath, type Locale } from "@/i18n/config";
import { getMessages } from "@/i18n/messages";
import { toolCopy } from "@/components/tools/tool-page";
import { listArticles } from "@/lib/articles/queries";
import { absoluteUrl } from "@/lib/env";
import { hasProducts, listCollections } from "@/lib/shop/queries";

export const revalidate = 3600;

const heading: Record<Locale, string> = { en: "English", es: "Español" };

/** A plain-text map of the site for AI assistants. See llmstxt.org. */
export async function GET() {
  const shopOpen = await hasProducts();
  const sections = await Promise.all(
    locales.map(async (locale) => {
      const t = getMessages(locale);
      const link = (title: string, path: string, about: string) =>
        `- [${title}](${absoluteUrl(localePath(locale, path))}): ${about}`;
      const [articles, collections] = await Promise.all([
        listArticles(locale),
        shopOpen ? listCollections(locale) : [],
      ]);

      return [
        `## ${heading[locale]}: ${t.nav.tools}`,
        Object.entries(toolCopy(t.tools))
          .map(([slug, tool]) => link(tool.name, `/tools/${slug}`, tool.description))
          .join("\n"),
        ...(articles.length > 0
          ? [
              `## ${heading[locale]}: ${t.nav.guides}`,
              articles
                .map((row) => link(row.title, `/guides/${row.slug}.md`, row.description))
                .join("\n"),
            ]
          : []),
        ...(shopOpen
          ? [
              `## ${heading[locale]}: ${t.nav.shop}`,
              [
                link(t.shop.title, "/shop", t.shop.description),
                ...collections.map((row) =>
                  link(
                    row.title,
                    `/shop/collections/${row.handle}`,
                    row.description.replace(/\s+/g, " ").slice(0, 200) || row.title,
                  ),
                ),
              ].join("\n"),
            ]
          : []),
      ].join("\n\n");
    }),
  );

  const body = [
    "# Casa Paris",
    `> ${getMessages("en").common.siteDescription}`,
    "Families use it free at every step. Padrinos and madrinas (sponsors) open one shared link, choose what they'll give, and it's marked as taken so nothing is bought twice. Event pages, guest lists and registries are private and aren't listed here.",
    ...sections,
  ].join("\n\n");

  return new Response(`${body}\n`, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
