import { eq } from "drizzle-orm";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { subscribers } from "@/db/schema";
import type { Db } from "@/db/seed/types";
import { createTestDb } from "@/test/db";

import { upsertSubscriber } from "./subscribers";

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

async function read(email: string) {
  const rows = await db
    .select()
    .from(subscribers)
    .where(eq(subscribers.email, email))
    .limit(1);
  return rows[0];
}

describe("upsertSubscriber", () => {
  it("inserts a new subscriber", async () => {
    await upsertSubscriber(db, {
      email: "Bride@Example.com",
      tags: ["quiz:dress-style"],
      consent: true,
    });

    const row = await read("bride@example.com");
    expect(row.email).toBe("bride@example.com");
    expect(row.consent).toBe(true);
    expect(row.tags).toEqual(["quiz:dress-style"]);
  });

  it("unions tags instead of replacing them on repeat signup", async () => {
    await upsertSubscriber(db, {
      email: "bride@example.com",
      tags: ["quiz:veil-style", "outcome:blusher"],
      consent: true,
    });

    const row = await read("bride@example.com");
    expect([...row.tags].sort()).toEqual([
      "outcome:blusher",
      "quiz:dress-style",
      "quiz:veil-style",
    ]);
  });

  it("does not duplicate an existing tag", async () => {
    await upsertSubscriber(db, {
      email: "bride@example.com",
      tags: ["quiz:dress-style"],
      consent: true,
    });

    const row = await read("bride@example.com");
    expect(row.tags.filter((t) => t === "quiz:dress-style")).toHaveLength(1);
  });

  it("handles an empty tag list without clearing existing tags", async () => {
    await upsertSubscriber(db, { email: "bride@example.com", tags: [] });

    const row = await read("bride@example.com");
    expect(row.tags.length).toBe(3);
  });

  it("normalizes casing and whitespace so one person is one row", async () => {
    await upsertSubscriber(db, { email: "  BRIDE@example.com  " });

    const rows = await db.select().from(subscribers);
    expect(rows).toHaveLength(1);
  });

  it("turns consent on at a repeat signup, and never quietly off", async () => {
    await upsertSubscriber(db, { email: "madrina@example.com", consent: false });
    await upsertSubscriber(db, { email: "madrina@example.com", consent: true });
    expect((await read("madrina@example.com")).consent).toBe(true);

    await upsertSubscriber(db, { email: "madrina@example.com", consent: false });
    expect((await read("madrina@example.com")).consent).toBe(true);
  });
});
