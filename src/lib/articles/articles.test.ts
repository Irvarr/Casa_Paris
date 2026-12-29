import { eq } from "drizzle-orm";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { articles, quizVersions, quizzes } from "@/db/schema";
import { isUniqueViolation } from "@/db/errors";
import { articleSeeder, starterGuides } from "@/db/seed/articles";
import type { Db } from "@/db/seed/types";
import { sponsorships } from "@/lib/planning/sponsorships";
import { submitQuiz } from "@/lib/quiz/submit";
import { quinceStyleContent } from "@/db/seed/quizzes/quince-style";
import { createTestDb } from "@/test/db";

import { badLinks, isSafeHref, parseInline } from "./inline";
import { articleMarkdown } from "./markdown";
import {
  getArticle,
  listArticles,
  publishArticle,
  submitArticle,
  unpublishArticle,
} from "./queries";
import { articleSchema, articleSubmissionSchema } from "./schema";

describe("inline text", () => {
  it("reads bold, italic and safe links", () => {
    expect(parseInline("a **b** *c* [d](/e) f")).toEqual([
      { type: "text", text: "a " },
      { type: "strong", text: "b" },
      { type: "text", text: " " },
      { type: "em", text: "c" },
      { type: "text", text: " " },
      { type: "link", text: "d", href: "/e" },
      { type: "text", text: " f" },
    ]);
  });

  it("refuses links that could run code or leave the site unnoticed", () => {
    for (const href of ["javascript:alert(1)", "//evil.com", "/\\evil.com", "http://x.com", "x"]) {
      expect(isSafeHref(href), href).toBe(false);
      expect(badLinks(`[x](${href})`)).toHaveLength(1);
    }
    expect(isSafeHref("/tools/padrino-list")).toBe(true);
    expect(isSafeHref("https://example.com/a?b=c")).toBe(true);
  });
});

describe("starter guides", () => {
  const parsed = starterGuides.map((guide) => articleSubmissionSchema.parse(guide));
  const byKey = Map.groupBy(parsed, (guide) => guide.translationKey);

  it("exist in both languages with the same structure", () => {
    for (const [key, versions] of byKey) {
      expect(versions.map((v) => v.locale).sort(), key).toEqual(["en", "es"]);
      const [a, b] = versions;
      expect(a.article.blocks.map((x) => x.type), key).toEqual(
        b.article.blocks.map((x) => x.type),
      );
      expect(a.article.faqs.length, key).toBe(b.article.faqs.length);
      expect(a.article.topic, key).toBe(b.article.topic);
    }
  });

  it("only link to pages and padrino roles that exist", () => {
    const known = new Set([
      "/tools/padrino-list",
      "/tools/budget-calculator",
      "/tools/planning-timeline",
    ]);
    for (const { locale, article, slug } of parsed) {
      const guides = new Set(
        parsed.filter((g) => g.locale === locale).map((g) => `/guides/${g.slug}`),
      );
      for (const [, href] of JSON.stringify(article).matchAll(/\]\((\/[^)]+)\)/g)) {
        expect(known.has(href) || guides.has(href), `${slug}: ${href}`).toBe(true);
      }
      for (const key of article.related) expect(byKey.has(key), `${slug}: ${key}`).toBe(true);
      for (const block of article.blocks) {
        if (block.type !== "products") continue;
        for (const key of block.sponsorshipKeys ?? []) {
          expect(sponsorships.some((row) => row.key === key), key).toBe(true);
        }
      }
    }
  });

  it("claim no prices or percentages without a source", () => {
    for (const { article, slug } of parsed) {
      if (article.sources.length > 0) continue;
      expect(JSON.stringify(article), slug).not.toMatch(/\$\s?\d|\d\s?%/);
    }
  });
});

describe("articleSchema", () => {
  const base = starterGuides[0].article;
  it("rejects unsafe links and uneven tables", () => {
    const withBlock = (block: unknown) =>
      articleSchema.safeParse({ ...base, blocks: [block] }).success;
    expect(withBlock({ type: "paragraph", text: "[x](javascript:alert(1))" })).toBe(false);
    expect(withBlock({ type: "image", url: "http://x.com/a.png", alt: "x" })).toBe(false);
    expect(withBlock({ type: "table", headers: ["a", "b"], rows: [["1"]] })).toBe(false);
    expect(withBlock({ type: "html", text: "<b>" })).toBe(false);
  });
});

describe("articleMarkdown", () => {
  it("renders tables and absolute, localized links", () => {
    const guide = articleSubmissionSchema.parse(
      starterGuides.find((g) => g.slug === "padrinos-de-quinceanera-lista"),
    );
    const text = articleMarkdown(guide.article, {
      locale: "es",
      path: `/guides/${guide.slug}`,
      updated: new Date("2027-01-02T00:00:00Z"),
      faqTitle: "Preguntas",
      sourcesTitle: "Fuentes",
    });
    expect(text).toContain("| Padrino o madrina de | Qué apadrina |\n| --- | --- |");
    expect(text).toMatch(/\]\(http[^)]+\/es\/guides\/como-pedir-padrinos\)/);
    expect(text).toContain("## Preguntas");
    expect(text).not.toContain("undefined");
  });
});

describe("publishing", () => {
  let db: Db;
  let close: () => Promise<void>;
  beforeAll(async () => {
    ({ db, close } = await createTestDb());
    await articleSeeder.run(db);
  });
  afterAll(() => close());

  const slug = "quinceanera-padrinos-list";
  const guide = starterGuides.find((g) => g.slug === slug)!;
  const idOf = async (value: string) =>
    (await db.select().from(articles).where(eq(articles.slug, value)))[0].id;

  it("seeds only drafts, once", async () => {
    await articleSeeder.run(db);
    expect(await db.select().from(articles)).toHaveLength(starterGuides.length);
    expect(await listArticles(undefined, db)).toEqual([]);
    expect(await getArticle(slug, db)).toEqual([]);
  });

  it("links a translation only once it's live too", async () => {
    await publishArticle(await idOf(slug), db);
    expect((await getArticle(slug, db))[0].translations).toHaveLength(1);
    await publishArticle(await idOf("padrinos-de-quinceanera-lista"), db);
    expect((await getArticle(slug, db))[0].translations).toHaveLength(2);
    expect(await listArticles("es", db)).toHaveLength(1);
  });

  it("keeps the live page when a new draft comes in", async () => {
    const title = "A New Title From the Content Machine";
    const result = await submitArticle(
      { ...guide, article: { ...guide.article, title } },
      "api",
      db,
    );
    expect(result.created).toBe(false);
    expect((await getArticle(slug, db))[0].title).toBe(guide.article.title);
    const before = (await getArticle(slug, db))[0].publishedAt;
    await publishArticle(result.id, db);
    const [after] = await getArticle(slug, db);
    expect(after.title).toBe(title);
    expect(after.publishedAt).toEqual(before);
    await unpublishArticle(result.id, db);
    expect(await getArticle(slug, db)).toEqual([]);
  });

  it("won't put one translation key on two pages", async () => {
    const error = await submitArticle({ ...guide, slug: "another-slug" }, "api", db).catch(
      (e: unknown) => e,
    );
    expect(isUniqueViolation(error)).toBe(true);
  });

  it("adds quiz versions without touching a published quiz", async () => {
    const quiz = {
      slug: "test-quiz",
      locale: "en" as const,
      translationKey: "test-quiz",
      title: "First title",
      content: quinceStyleContent,
    };
    const first = await submitQuiz(quiz, db);
    expect(first.version).toBe(1);
    await db
      .update(quizzes)
      .set({ status: "published", publishedVersion: 1 })
      .where(eq(quizzes.id, first.id));
    const second = await submitQuiz({ ...quiz, title: "Second title" }, db);
    expect(second).toEqual({ id: first.id, version: 2 });
    const [row] = await db.select().from(quizzes).where(eq(quizzes.id, first.id));
    expect(row).toMatchObject({ title: "First title", publishedVersion: 1 });
    expect(await db.select().from(quizVersions)).toHaveLength(2);
  });
});
