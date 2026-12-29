import { CopyButton } from "@/components/share";
import { ProductGrid } from "@/components/shop/product-grid";
import { toolCopy } from "@/components/tools/tool-page";
import { Link } from "@/i18n/client";
import type { Locale } from "@/i18n/config";
import type { Messages } from "@/i18n/messages";
import type { ArticleBlock } from "@/lib/articles/schema";
import { listProducts } from "@/lib/shop/queries";
import { slugify } from "@/lib/tokens";

import { RichText } from "./rich-text";

export const headingId = (text: string) => slugify(text);

export function ArticleBody({
  blocks,
  locale,
  t,
}: {
  blocks: ArticleBlock[];
  locale: Locale;
  t: Messages;
}) {
  return (
    <div className="flex flex-col gap-5 text-lg leading-relaxed">
      {blocks.map((block, index) => (
        <Block key={index} block={block} locale={locale} t={t} />
      ))}
    </div>
  );
}

function Block({
  block,
  locale,
  t,
}: {
  block: ArticleBlock;
  locale: Locale;
  t: Messages;
}) {
  switch (block.type) {
    case "heading":
      return block.level === 2 ? (
        <h2 id={headingId(block.text)} className="mt-8 scroll-mt-24 text-3xl">
          {block.text}
        </h2>
      ) : (
        <h3 className="mt-3 text-2xl">{block.text}</h3>
      );
    case "paragraph":
      return (
        <p>
          <RichText>{block.text}</RichText>
        </p>
      );
    case "list": {
      const Tag = block.ordered ? "ol" : "ul";
      return (
        <Tag
          className={`flex flex-col gap-2 pl-6 marker:text-brand-accent ${block.ordered ? "list-decimal" : "list-disc"}`}
        >
          {block.items.map((item, index) => (
            <li key={index} className="pl-1">
              <RichText>{item}</RichText>
            </li>
          ))}
        </Tag>
      );
    }
    case "table":
      return (
        <div className="-mx-6 overflow-x-auto px-6 sm:mx-0 sm:px-0">
          <table className="w-full min-w-md text-left text-base">
            <thead>
              <tr className="border-b-2 border-brand-primary">
                {block.headers.map((header) => (
                  <th key={header} scope="col" className="py-2 pr-4 font-semibold">
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-border">
              {block.rows.map((row, rowIndex) => (
                <tr key={rowIndex} className="align-top">
                  {row.map((cell, cellIndex) => (
                    <td
                      key={cellIndex}
                      className={`py-3 pr-4 ${cellIndex === 0 ? "font-semibold" : ""}`}
                    >
                      <RichText>{cell}</RichText>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case "note":
      return (
        <p className="rounded-card bg-brand-secondary p-6">
          <RichText>{block.text}</RichText>
        </p>
      );
    case "copy":
      return (
        <figure className="rounded-card border border-brand-border p-6">
          {block.label ? (
            <figcaption className="mb-2 text-base font-semibold text-brand-primary">
              {block.label}
            </figcaption>
          ) : null}
          <blockquote className="whitespace-pre-line">{block.text}</blockquote>
          <div className="mt-3 -ml-3">
            <CopyButton value={block.text} label={t.guides.copy} />
          </div>
        </figure>
      );
    case "tool": {
      const tool = toolCopy(t.tools)[block.tool];
      return (
        <Link
          href={`/tools/${block.tool}`}
          className="group block rounded-card bg-brand-blush p-6"
        >
          <span className="text-base font-semibold text-brand-accent">
            {t.guides.tryTool}
          </span>
          <span className="mt-1 block font-heading text-2xl font-semibold underline-offset-4 group-hover:underline">
            {tool.name}
          </span>
          <span className="mt-1 block text-base">{tool.card}</span>
        </Link>
      );
    }
    case "products":
      return <ShopBlock block={block} locale={locale} t={t} />;
    case "image":
      return (
        <figure>
          {/* eslint-disable-next-line @next/next/no-img-element -- art can come from any https host. */}
          <img
            src={block.url}
            alt={block.alt}
            loading="lazy"
            className="w-full rounded-card"
          />
          {block.caption ? (
            <figcaption className="mt-2 text-base text-brand-text-light">
              {block.caption}
            </figcaption>
          ) : null}
        </figure>
      );
  }
}

async function ShopBlock({
  block,
  locale,
  t,
}: {
  block: Extract<ArticleBlock, { type: "products" }>;
  locale: Locale;
  t: Messages;
}) {
  const products = await listProducts(locale, {
    collection: block.collection,
    sponsorshipKeys: block.sponsorshipKeys,
    limit: 4,
  });
  if (products.length === 0) return null;
  return (
    <aside className="my-4">
      <p className="mb-4 font-heading text-2xl font-semibold">{t.guides.fromShop}</p>
      <ProductGrid products={products} locale={locale} t={t.shop} />
    </aside>
  );
}
