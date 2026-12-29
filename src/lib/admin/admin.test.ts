import { eq } from "drizzle-orm";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import { articles, vendors } from "@/db/schema";
import { articleSeeder } from "@/db/seed/articles";
import { quizSeeder } from "@/db/seed/quizzes";
import type { Db } from "@/db/seed/types";
import { publishArticle, submitArticle } from "@/lib/articles/queries";
import { articleSchema } from "@/lib/articles/schema";
import { getPublishedQuiz } from "@/lib/quiz/queries";
import { submitQuiz } from "@/lib/quiz/submit";
import { createTestDb } from "@/test/db";

import {
  approveVendor,
  listAllArticles,
  listAllQuizzes,
  overview,
  publishQuiz,
  shopOverview,
  toggleFeatured,
  unpublishQuiz,
} from "./queries";
import { isAdminEmail } from "./require";

describe("isAdminEmail", () => {
  it("lets nobody in when the list is empty", () => {
    vi.stubEnv("ADMIN_EMAILS", "");
    expect(isAdminEmail("")).toBe(false);
    expect(isAdminEmail("a@example.com")).toBe(false);
    vi.stubEnv("ADMIN_EMAILS", " A@example.com, ,b@example.com");
    expect(isAdminEmail("a@Example.com")).toBe(true);
    expect(isAdminEmail("ab@example.com")).toBe(false);
    expect(isAdminEmail("")).toBe(false);
    vi.unstubAllEnvs();
  });
});

describe("admin queries", () => {
  let db: Db;
  let close: () => Promise<void>;
  beforeAll(async () => {
    ({ db, close } = await createTestDb());
    await articleSeeder.run(db);
    await quizSeeder.run(db);
  });
  afterAll(() => close());

  it("tells drafts, live pages and waiting changes apart", async () => {
    const [first] = await listAllArticles(db);
    expect(first.state).toBe("draft");
    await publishArticle(first.id, db);
    const state = async () =>
      (await listAllArticles(db)).find((row) => row.id === first.id)?.state;
    expect(await state()).toBe("live");

    const [row] = await db.select().from(articles).where(eq(articles.id, first.id));
    await submitArticle(
      {
        locale: row.locale,
        slug: row.slug,
        translationKey: row.translationKey,
        article: { ...articleSchema.parse(row.draft), title: "A changed title here" },
      },
      "api",
      db,
    );
    expect(await state()).toBe("changed");
  });

  it("publishes the newest quiz version", async () => {
    const quiz = (await listAllQuizzes(db)).find((row) => row.slug === "dress-style")!;
    expect(quiz.state).toBe("draft");
    await publishQuiz(quiz.id, db);
    const live = await getPublishedQuiz("dress-style", db);
    expect(live?.version).toBe(1);

    await submitQuiz(
      {
        slug: "dress-style",
        locale: "en",
        translationKey: "dress-style",
        title: "What's your style?",
        content: live!.content,
      },
      db,
    );
    expect((await listAllQuizzes(db)).find((row) => row.id === quiz.id)?.state).toBe("changed");
    await publishQuiz(quiz.id, db);
    expect((await getPublishedQuiz("dress-style", db))?.version).toBe(2);
    await unpublishQuiz(quiz.id, db);
    expect(await getPublishedQuiz("dress-style", db)).toBeNull();
  });

  it("approves a vendor once and features only listed ones", async () => {
    const [vendor] = await db
      .insert(vendors)
      .values({
        slug: "test",
        name: "Test",
        category: "dj",
        city: "Dallas",
        state: "TX",
        cityKey: "dallas-tx",
        about: "Test listing",
        languages: ["es"],
        eventTypes: ["quinceanera"],
        contactName: "Test",
        contactEmail: "test@example.com",
      })
      .returning();
    const featured = async () =>
      (await db.select().from(vendors).where(eq(vendors.id, vendor.id)))[0].featured;
    await toggleFeatured(vendor.id, db);
    expect(await featured()).toBe(false);
    expect(await approveVendor(vendor.id, db)).not.toBeNull();
    expect(await approveVendor(vendor.id, db)).toBeNull();
    await toggleFeatured(vendor.id, db);
    expect(await featured()).toBe(true);
  });

  it("counts from an empty start", async () => {
    expect(await overview(db)).toMatchObject({ events: 0, gifts: 0, giftCents: 0 });
    expect((await shopOverview(db)).catalog).toEqual({ count: 0, syncedAt: null });
  });
});
