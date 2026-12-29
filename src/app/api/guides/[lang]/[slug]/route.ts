import { localePath, toLocale } from "@/i18n/config";
import { getMessages } from "@/i18n/messages";
import { articleMarkdown } from "@/lib/articles/markdown";
import { getArticle } from "@/lib/articles/queries";
import { absoluteUrl } from "@/lib/env";

/** Serves `/guides/<slug>.md`, rewritten here by next.config. */
export async function GET(
  _request: Request,
  { params }: RouteContext<"/api/guides/[lang]/[slug]">,
) {
  const { lang, slug } = await params;
  const locale = toLocale(lang);
  const found = (await getArticle(slug)).find((row) => row.locale === locale);
  if (!found) return new Response("Not found\n", { status: 404 });

  const t = getMessages(locale).guides;
  const path = `/guides/${slug}`;
  return new Response(
    articleMarkdown(found.article, {
      locale,
      path,
      updated: found.updatedAt,
      faqTitle: t.faqs,
      sourcesTitle: t.sources,
    }),
    {
      headers: {
        "Content-Type": "text/markdown; charset=utf-8",
        // Search results should show the page, not its text copy.
        "X-Robots-Tag": "noindex",
        Link: `<${absoluteUrl(localePath(locale, path))}>; rel="canonical"`,
        "Cache-Control": "public, max-age=0, s-maxage=3600",
      },
    },
  );
}
