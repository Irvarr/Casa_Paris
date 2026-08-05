import { eq } from "drizzle-orm";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { checklistTasks, courtMembers, parties, users } from "@/db/schema";
import { checklistSeeder } from "@/db/seed/checklists";
import type { Db } from "@/db/seed/types";
import { createTestDb } from "@/test/db";

import { cloneDefaultChecklist, reschedule } from "./clone";
import { listChecklistTasks, summarizeChecklist } from "./queries";

let db: Db;
let close: () => Promise<void>;
let ownerId: string;

async function makeParty(
  name: string,
  eventType: "wedding" | "quinceanera",
  eventDate: string | null,
) {
  const [party] = await db
    .insert(parties)
    .values({
      ownerUserId: ownerId,
      name,
      eventType,
      eventDate,
      slug: `${name.toLowerCase().replace(/\W+/g, "-")}-${Math.random().toString(36).slice(2, 8)}`,
      inviteToken: Math.random().toString(36).slice(2),
    })
    .returning({ id: parties.id });
  return party.id;
}

beforeAll(async () => {
  const testDb = await createTestDb();
  db = testDb.db;
  close = testDb.close;

  await checklistSeeder.run(db);

  const [owner] = await db
    .insert(users)
    .values({ email: "owner@example.com" })
    .returning({ id: users.id });
  ownerId = owner.id;
});

afterAll(async () => {
  await close();
});

describe("cloneDefaultChecklist", () => {
  it("clones the wedding template with derived due dates", async () => {
    const partyId = await makeParty("Ana & Luis", "wedding", "2027-09-04");
    const count = await cloneDefaultChecklist(db, {
      id: partyId,
      eventType: "wedding",
      eventDate: "2027-09-04",
    });

    expect(count).toBeGreaterThan(20);

    const tasks = await listChecklistTasks(partyId, db);
    const twelveMonths = tasks.filter((t) => t.monthsBefore === 12);

    expect(twelveMonths.length).toBeGreaterThan(0);
    // Twelve months before 2027-09-04.
    expect(twelveMonths[0].dueDate).toBe("2026-09-04");

    const finalMonth = tasks.filter((t) => t.monthsBefore === 1);
    expect(finalMonth[0].dueDate).toBe("2027-08-04");
  });

  it("clones the quinceañera template, not the wedding one", async () => {
    const partyId = await makeParty("María", "quinceanera", "2027-06-12");
    await cloneDefaultChecklist(db, {
      id: partyId,
      eventType: "quinceanera",
      eventDate: "2027-06-12",
    });

    const titles = (await listChecklistTasks(partyId, db)).map((t) => t.title);

    expect(titles.some((t) => t.includes("padrinos"))).toBe(true);
    expect(titles.some((t) => t.includes("vals"))).toBe(true);
    expect(titles.some((t) => t.includes("misa"))).toBe(true);
    expect(titles.some((t) => t.includes("wedding dress"))).toBe(false);
  });

  it("creates tasks without due dates when the event has no date", async () => {
    const partyId = await makeParty("Undated", "wedding", null);
    await cloneDefaultChecklist(db, {
      id: partyId,
      eventType: "wedding",
      eventDate: null,
    });

    const tasks = await listChecklistTasks(partyId, db);
    expect(tasks.length).toBeGreaterThan(0);
    expect(tasks.every((t) => t.dueDate === null)).toBe(true);
    // The milestone survives, so dates can be filled in later.
    expect(tasks.some((t) => t.monthsBefore === 12)).toBe(true);
  });

  /**
   * A retried party creation must not produce a doubled checklist.
   */
  it("is a no-op when the party already has tasks", async () => {
    const partyId = await makeParty("Twice", "wedding", "2027-09-04");
    const first = await cloneDefaultChecklist(db, {
      id: partyId,
      eventType: "wedding",
      eventDate: "2027-09-04",
    });
    const second = await cloneDefaultChecklist(db, {
      id: partyId,
      eventType: "wedding",
      eventDate: "2027-09-04",
    });

    expect(second).toBe(0);
    expect(await listChecklistTasks(partyId, db)).toHaveLength(first);
  });

  /**
   * The clone is a snapshot: editing a party's copy must never reach back into
   * the template or another party.
   */
  it("produces an independent copy per party", async () => {
    const a = await makeParty("Party A", "wedding", "2027-09-04");
    const b = await makeParty("Party B", "wedding", "2027-09-04");
    await cloneDefaultChecklist(db, { id: a, eventType: "wedding", eventDate: "2027-09-04" });
    await cloneDefaultChecklist(db, { id: b, eventType: "wedding", eventDate: "2027-09-04" });

    const aTasks = await listChecklistTasks(a, db);
    await db
      .update(checklistTasks)
      .set({ title: "Renamed locally" })
      .where(eq(checklistTasks.id, aTasks[0].id));

    const bTasks = await listChecklistTasks(b, db);
    expect(bTasks[0].title).not.toBe("Renamed locally");
  });
});

describe("reschedule", () => {
  it("shifts template-derived due dates when the event moves", async () => {
    const partyId = await makeParty("Movable", "wedding", "2027-09-04");
    await cloneDefaultChecklist(db, {
      id: partyId,
      eventType: "wedding",
      eventDate: "2027-09-04",
    });

    await reschedule(db, { id: partyId, eventDate: "2027-10-04" });

    const tasks = await listChecklistTasks(partyId, db);
    expect(tasks.find((t) => t.monthsBefore === 12)?.dueDate).toBe(
      "2026-10-04",
    );
  });

  /**
   * A date the owner typed is theirs. Only template-derived tasks move.
   */
  it("leaves a hand-added task's date alone", async () => {
    const partyId = await makeParty("Custom", "wedding", "2027-09-04");
    await cloneDefaultChecklist(db, {
      id: partyId,
      eventType: "wedding",
      eventDate: "2027-09-04",
    });

    await db.insert(checklistTasks).values({
      partyId,
      title: "Book the mariachi",
      dueDate: "2027-01-15",
      sortOrder: 999,
    });

    await reschedule(db, { id: partyId, eventDate: "2028-09-04" });

    const tasks = await listChecklistTasks(partyId, db);
    expect(
      tasks.find((t) => t.title === "Book the mariachi")?.dueDate,
    ).toBe("2027-01-15");
    expect(tasks.find((t) => t.monthsBefore === 12)?.dueDate).toBe(
      "2027-09-04",
    );
  });

  it("clears due dates when the event date is removed", async () => {
    const partyId = await makeParty("Cleared", "wedding", "2027-09-04");
    await cloneDefaultChecklist(db, {
      id: partyId,
      eventType: "wedding",
      eventDate: "2027-09-04",
    });

    await reschedule(db, { id: partyId, eventDate: null });

    const tasks = await listChecklistTasks(partyId, db);
    expect(tasks.every((t) => t.dueDate === null)).toBe(true);
  });
});

describe("assignment and progress", () => {
  it("resolves the assignee's name and survives their removal", async () => {
    const partyId = await makeParty("Assigned", "wedding", "2027-09-04");
    await cloneDefaultChecklist(db, {
      id: partyId,
      eventType: "wedding",
      eventDate: "2027-09-04",
    });

    const [member] = await db
      .insert(courtMembers)
      .values({ partyId, fullName: "Sofía Ramírez", roleKey: "bridesmaid" })
      .returning({ id: courtMembers.id });

    const tasks = await listChecklistTasks(partyId, db);
    await db
      .update(checklistTasks)
      .set({ assignedCourtMemberId: member.id })
      .where(eq(checklistTasks.id, tasks[0].id));

    let updated = await listChecklistTasks(partyId, db);
    expect(updated[0].assigneeName).toBe("Sofía Ramírez");

    // Removing a court member must unassign, not delete the task.
    await db.delete(courtMembers).where(eq(courtMembers.id, member.id));

    updated = await listChecklistTasks(partyId, db);
    expect(updated).toHaveLength(tasks.length);
    expect(updated[0].assignedCourtMemberId).toBeNull();
    expect(updated[0].assigneeName).toBeNull();
  });

  it("counts completion and overdue tasks", () => {
    const today = new Date("2027-01-15T12:00:00Z");
    const progress = summarizeChecklist(
      [
        { dueDate: "2026-12-01", isComplete: false },
        { dueDate: "2027-01-15", isComplete: false },
        { dueDate: "2027-02-01", isComplete: false },
        { dueDate: "2026-01-01", isComplete: true },
        { dueDate: null, isComplete: false },
      ].map((t, i) => ({
        id: String(i),
        title: "t",
        description: null,
        category: null,
        monthsBefore: null,
        sortOrder: i,
        assignedCourtMemberId: null,
        assigneeName: null,
        ...t,
      })),
      today,
    );

    expect(progress.total).toBe(5);
    expect(progress.complete).toBe(1);
    // Only the 2026-12-01 task. Due today is not overdue, and a completed
    // past-due task doesn't count.
    expect(progress.overdue).toBe(1);
  });
});
