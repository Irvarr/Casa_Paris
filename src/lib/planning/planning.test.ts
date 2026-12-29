import { eq } from "drizzle-orm";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { budgetItems, courtMembers, parties, planningDrafts, registryItems, users } from "@/db/schema";
import type { Db } from "@/db/seed/types";
import { budgetCategories } from "@/lib/budget/categories";
import { createTestDb } from "@/test/db";

import { planningDraftSchema } from "./draft";
import { applyDraft, createDraft, readDraft, takeDraft } from "./drafts";
import { sponsorships } from "./sponsorships";
import { checklistTemplateData, taskSpanish } from "./tasks";
import { timelineCalendar, timelineStages } from "./timeline";

describe("planning data", () => {
  it("has every task in Spanish", () => {
    for (const task of checklistTemplateData.flatMap((template) => template.tasks)) {
      expect(taskSpanish, task.title).toHaveProperty([task.title]);
      if (task.description) expect(taskSpanish).toHaveProperty([task.description]);
    }
  });

  it("fits every budget and padrino row into a draft", () => {
    for (const eventType of ["quinceanera", "wedding"] as const) {
      const draft = planningDraftSchema.safeParse({
        tool: "budget-calculator",
        eventType,
        lines: budgetCategories[eventType].map((c) => ({
          name: c.label.es,
          estimateCents: 100,
        })),
        sponsors: sponsorships
          .filter((s) => s.eventType === eventType)
          .map((s) => ({ key: s.key, title: s.label, name: "x" })),
      });
      expect(draft.success).toBe(true);
    }
  });
});

describe("timeline calendar", () => {
  const stages = timelineStages("quinceanera", "es");
  const file = timelineCalendar({
    eventTitle: "XV; Ana, fiesta",
    eventDate: "2027-03-31",
    stages,
    now: new Date("2026-01-02T03:04:05Z"),
  });

  it("goes from the earliest stage to the last", () => {
    expect(stages.map((stage) => stage.monthsBefore)).toEqual([12, 9, 6, 3, 1]);
  });

  it("clamps short months and escapes text", () => {
    expect(file).toContain("DTSTART;VALUE=DATE:20270228");
    expect(file).toContain("SUMMARY:XV\\; Ana\\, fiesta");
    expect(file).toContain("DTSTAMP:20260102T030405Z");
  });

  it("keeps lines within 75 bytes and ids unique", () => {
    const encoder = new TextEncoder();
    for (const line of file.split("\r\n")) {
      expect(encoder.encode(line).length).toBeLessThanOrEqual(75);
    }
    const ids = file.match(/^UID:.+$/gm) ?? [];
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids.length).toBe(file.match(/BEGIN:VEVENT/g)?.length);
  });
});

describe("drafts", () => {
  let db: Db;
  let close: () => Promise<void>;
  beforeAll(async () => {
    ({ db, close } = await createTestDb());
  });
  afterAll(() => close());

  const draft = planningDraftSchema.parse({
    tool: "padrino-list",
    eventType: "quinceanera",
    totalCents: 500000,
    lines: [{ name: "Salón", estimateCents: 200000 }],
    sponsors: [
      { key: "tiara", title: "whatever the browser said", name: "Tía Rosa" },
      { key: "pastel", title: "Cake", name: "" },
      { key: null, title: "Mariachi", name: "Tío Juan" },
      { key: "made-up", title: "Unknown", name: "" },
    ],
  });

  it("can be used once and never stores the token", async () => {
    const token = await createDraft(draft, db);
    const [row] = await db.select().from(planningDrafts);
    expect(row.tokenHash).not.toContain(token);
    expect(await readDraft(token, db)).toEqual(draft);
    expect(await takeDraft(token, db)).toEqual(draft);
    expect(await takeDraft(token, db)).toBeNull();
    expect(await readDraft("nope", db)).toBeNull();
  });

  it("expires, and old ones are cleared", async () => {
    const token = await createDraft(draft, db);
    await db.update(planningDrafts).set({ expiresAt: new Date(Date.now() - 1000) });
    expect(await readDraft(token, db)).toBeNull();
    await createDraft(draft, db);
    expect(await db.select().from(planningDrafts)).toHaveLength(1);
  });

  it("becomes registry items, linked padrinos and a budget", async () => {
    const [user] = await db.insert(users).values({ email: "c@example.com" }).returning();
    const [party] = await db
      .insert(parties)
      .values({
        ownerUserId: user.id,
        eventType: "quinceanera",
        name: "XV",
        slug: "s",
        inviteToken: "i",
        locale: "es",
      })
      .returning();
    await applyDraft({ id: party.id, eventType: "quinceanera", locale: "es" }, draft, db);

    const court = await db.select().from(courtMembers);
    const items = await db.select().from(registryItems).orderBy(registryItems.sortOrder);
    const rosa = court.find((member) => member.fullName === "Tía Rosa");
    const juan = court.find((member) => member.fullName === "Tío Juan");
    expect(items.map((i) => [i.title, i.sponsorshipKey, i.assignedCourtMemberId])).toEqual([
      ["Tiara o corona", "tiara", rosa?.id],
      ["Pastel", "pastel", null],
      ["Mariachi", null, juan?.id],
      ["Unknown", null, null],
    ]);
    expect(rosa).toMatchObject({ roleKey: "padrino", sponsorshipCategoryKey: "tiara" });
    expect(await db.select().from(budgetItems)).toHaveLength(1);
    const [saved] = await db.select().from(parties).where(eq(parties.id, party.id));
    expect(saved.budgetCents).toBe(500000);
  });
});
