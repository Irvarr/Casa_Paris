import { eq } from "drizzle-orm";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { quizResponses, quizVersions, quizzes } from "@/db/schema";
import { quizSeeder, seedQuizzes } from "@/db/seed/quizzes";
import type { Db } from "@/db/seed/types";
import { createTestDb } from "@/test/db";

import {
  getPublishedQuiz,
  getResultByToken,
  listPublishedQuizzes,
} from "./queries";
import { scoreQuiz } from "./scoring";

let db: Db;
let close: () => Promise<void>;

beforeAll(async () => {
  const testDb = await createTestDb();
  db = testDb.db;
  close = testDb.close;
});

afterAll(async () => {
  await close();
});

async function publish(slug: string, version = 1) {
  await db
    .update(quizzes)
    .set({ status: "published", publishedVersion: version, publishedAt: new Date() })
    .where(eq(quizzes.slug, slug));
}

describe("migrations", () => {
  it("apply cleanly and create the expected tables", async () => {
    const rows = await db.select({ id: quizzes.id }).from(quizzes);
    expect(rows).toEqual([]);
  });
});

describe("quiz seeder", () => {
  it("seeds every quiz as a draft", async () => {
    await quizSeeder.run(db);

    const rows = await db
      .select({ slug: quizzes.slug, status: quizzes.status })
      .from(quizzes);

    expect(rows).toHaveLength(seedQuizzes.length);
    expect(rows.every((r) => r.status === "draft")).toBe(true);
    expect(rows.map((r) => r.slug).sort()).toEqual(
      seedQuizzes.map((quiz) => quiz.slug).sort(),
    );
  });

  it("is idempotent", async () => {
    await quizSeeder.run(db);
    await quizSeeder.run(db);

    const rows = await db.select({ id: quizzes.id }).from(quizzes);
    expect(rows).toHaveLength(seedQuizzes.length);

    const versions = await db.select({ id: quizVersions.id }).from(quizVersions);
    expect(versions).toHaveLength(seedQuizzes.length);
  });
});

describe("draft/published gate", () => {
  it("hides draft quizzes from the public list", async () => {
    expect(await listPublishedQuizzes(db)).toEqual([]);
    expect(await getPublishedQuiz("dress-style", db)).toBeNull();
  });

  it("exposes a quiz once published", async () => {
    await publish("dress-style");

    const list = await listPublishedQuizzes(db);
    expect(list).toHaveLength(1);
    expect(list[0].slug).toBe("dress-style");
    expect(list[0].questionCount).toBe(6);

    const quiz = await getPublishedQuiz("dress-style", db);
    expect(quiz?.version).toBe(1);
    expect(quiz?.content.questions).toHaveLength(6);
  });

  it("still hides the other draft", async () => {
    expect(await getPublishedQuiz("veil-style", db)).toBeNull();
  });

  /**
   * The check constraint is the backstop for the review gate: a published quiz
   * that names no version would render nothing.
   */
  it("refuses to publish a quiz without a version", async () => {
    await expect(
      db
        .update(quizzes)
        .set({ status: "published", publishedVersion: null })
        .where(eq(quizzes.slug, "veil-style")),
    ).rejects.toThrow();
  });
});

describe("result persistence", () => {
  it("round-trips a scored response through a shareable token", async () => {
    const quiz = await getPublishedQuiz("dress-style", db);
    expect(quiz).not.toBeNull();
    if (!quiz) return;

    const answers = Object.fromEntries(
      quiz.content.questions.map((q) => [q.id, q.options[0].id]),
    );
    const scored = scoreQuiz(answers, quiz.content);

    await db.insert(quizResponses).values({
      publicToken: "testtoken123",
      quizId: quiz.id,
      quizVersionId: quiz.versionId,
      answers,
      scores: scored.scores,
      outcomeKey: scored.outcome.key,
      resultSnapshot: scored.outcome,
      completedAt: new Date(),
    });

    const result = await getResultByToken("testtoken123", db);
    expect(result?.outcome.key).toBe(scored.outcome.key);
    expect(result?.outcome.title).toBe(scored.outcome.title);
    expect(result?.quizSlug).toBe("dress-style");
    expect(result?.hasEmail).toBe(false);
  });

  /**
   * The whole point of snapshotting: a shared link must survive the quiz being
   * unpublished or rewritten.
   */
  it("keeps rendering a result after the quiz is unpublished", async () => {
    await db
      .update(quizzes)
      .set({ status: "draft", publishedVersion: null })
      .where(eq(quizzes.slug, "dress-style"));

    const result = await getResultByToken("testtoken123", db);
    expect(result).not.toBeNull();
    expect(result?.outcome.title).toBeTruthy();

    await publish("dress-style");
  });

  it("returns null for an unknown token", async () => {
    expect(await getResultByToken("nope", db)).toBeNull();
  });
});
