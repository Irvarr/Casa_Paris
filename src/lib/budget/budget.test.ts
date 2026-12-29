import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { budgetItems, parties, registryItems, users } from "@/db/schema";
import { roleSeeder } from "@/db/seed/roles";
import type { Db } from "@/db/seed/types";
import { listSponsorships } from "@/lib/parties/queries";
import { claimItem } from "@/lib/registry/claims";
import { createTestDb } from "@/test/db";

import { budgetCategories, splitBudget } from "./categories";
import { listBudget, summarizeBudget, toBudgetLine, type BudgetRow } from "./queries";

const types = ["quinceanera", "wedding"] as const;

describe("splitBudget", () => {
  it.each(types)("starting shares for a %s add up to 100", (type) => {
    const total = budgetCategories[type].reduce((sum, c) => sum + c.share, 0);
    expect(total).toBe(100);
  });

  it.each([0, 1, 99, 1_234_567, 2_000_000])("never loses a cent of %i", (total) => {
    for (const type of types) {
      const parts = splitBudget(type, total);
      expect(parts.reduce((sum, part) => sum + part.cents, 0)).toBe(total);
      expect(parts.every((part) => part.cents >= 0)).toBe(true);
    }
  });
});

const row = (values: Partial<BudgetRow>) =>
  ({ estimateCents: 0, actualCents: null, paidCents: 0, ...values }) as BudgetRow;

describe("budget lines", () => {
  it("uses the real price once there is one, even if it's zero", () => {
    expect(toBudgetLine(row({ estimateCents: 500 }), 0).costCents).toBe(500);
    expect(toBudgetLine(row({ estimateCents: 500, actualCents: 0 }), 0).costCents).toBe(0);
  });

  it("doesn't let extra padrino money hide other costs", () => {
    const summary = summarizeBudget([
      toBudgetLine(row({ estimateCents: 10000 }), 25000),
      toBudgetLine(row({ estimateCents: 8000, paidCents: 3000 }), 0),
    ]);
    expect(summary).toEqual({
      costCents: 18000,
      coveredCents: 10000,
      paidCents: 3000,
      leftCents: 5000,
    });
  });
});

describe("with a registry", () => {
  let db: Db;
  let close: () => Promise<void>;
  beforeAll(async () => {
    ({ db, close } = await createTestDb());
    await roleSeeder.run(db);
  });
  afterAll(() => close());

  it("only names padrino roles that exist", async () => {
    for (const type of types) {
      const known = new Set((await listSponsorships(type, db)).map((s) => s.key));
      for (const category of budgetCategories[type]) {
        for (const key of category.sponsorships) expect(known).toContain(key);
      }
    }
  });

  it("takes a promised share off what the family owes", async () => {
    const [user] = await db.insert(users).values({ email: "b@example.com" }).returning();
    const [party] = await db
      .insert(parties)
      .values({
        ownerUserId: user.id,
        eventType: "quinceanera",
        name: "XV",
        slug: "s",
        inviteToken: "i",
      })
      .returning();
    const [cake] = await db
      .insert(registryItems)
      .values({
        partyId: party.id,
        kind: "in_person",
        title: "Cake",
        quantity: 2,
        priceCents: 60000,
      })
      .returning();
    await db.insert(budgetItems).values({
      partyId: party.id,
      name: "Cake",
      estimateCents: 70000,
      registryItemId: cake.id,
    });
    await claimItem(db, {
      itemId: cake.id,
      partyId: party.id,
      quantity: 1,
      sponsorName: "Juan",
      locale: "en",
    });

    const [line] = await listBudget(party.id, db);
    expect(line).toMatchObject({ coveredCents: 30000, leftCents: 40000 });
  });
});
