import { localePath, type Locale } from "@/i18n/config";
import { absoluteUrl } from "@/lib/env";

import type { Article, ArticleBlock } from "./schema";

const absoluteLinks = (text: string, locale: Locale) =>
  text.replace(
    /\]\((\/[^)\s]*)\)/g,
    (_, path: string) => `](${absoluteUrl(localePath(locale, path))})`,
  );

function block(item: ArticleBlock, locale: Locale): string | null {
  const text = (value: string) => absoluteLinks(value, locale);
  switch (item.type) {
    case "heading":
      return `${"#".repeat(item.level)} ${item.text}`;
    case "paragraph":
      return text(item.text);
    case "note":
      return `> ${text(item.text)}`;
    case "list":
      return item.items
        .map((entry, index) => `${item.ordered ? `${index + 1}.` : "-"} ${text(entry)}`)
        .join("\n");
    case "table": {
      const row = (cells: string[]) =>
        `| ${cells.map((cell) => text(cell).replaceAll("|", "\\|")).join(" | ")} |`;
      return [
        row(item.headers),
        `|${" --- |".repeat(item.headers.length)}`,
        ...item.rows.map(row),
      ].join("\n");
    }
    case "copy":
      return [
        item.label ? `**${item.label}**\n` : null,
        item.text
          .split("\n")
          .map((line) => `> ${line}`.trimEnd())
          .join("\n"),
      ]
        .filter((part) => part !== null)
        .join("\n");
    case "tool":
      return absoluteUrl(localePath(locale, `/tools/${item.tool}`));
    case "image":
      return `![${item.alt}](${item.url})`;
    // The shop changes daily; a text copy of a guide shouldn't freeze prices.
    case "products":
      return null;
  }
}

/** The article as Markdown, for AI assistants and anyone who prefers text. */
export function articleMarkdown(
  article: Article,
  meta: { locale: Locale; path: string; updated: Date; faqTitle: string; sourcesTitle: string },
): string {
  return [
    `# ${article.title}`,
    article.answer,
    `${absoluteUrl(localePath(meta.locale, meta.path))} · ${meta.updated.toISOString().slice(0, 10)}`,
    ...article.blocks.map((item) => block(item, meta.locale)),
    ...(article.faqs.length > 0
      ? [
          `## ${meta.faqTitle}`,
          ...article.faqs.map((faq) => `### ${faq.q}\n\n${faq.a}`),
        ]
      : []),
    ...(article.sources.length > 0
      ? [
          `## ${meta.sourcesTitle}`,
          article.sources.map((source) => `- [${source.title}](${source.url})`).join("\n"),
        ]
      : []),
  ]
    .filter((part) => part !== null)
    .join("\n\n")
    .concat("\n");
}
