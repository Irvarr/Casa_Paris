import { and, asc, eq, inArray } from "drizzle-orm";

import { getDb } from "@/db";
import { budgetItems, registryClaims, registryItems } from "@/db/schema";
import type { Db } from "@/db/seed/types";
import { claimValue, listRegistryItems } from "@/lib/registry/queries";

export type BudgetRow = typeof budgetItems.$inferSelect;

export interface BudgetLine extends BudgetRow {
  /** The quote if there is one, otherwise the estimate. */
  costCents: number;
  /** Promised or paid by padrinos through the linked registry item. */
  coveredCents: number;
  /** What the family still has to pay on this line. */
  leftCents: number;
}

export interface BudgetSummary {
  costCents: number;
  coveredCents: number;
  paidCents: number;
  leftCents: number;
}

export function toBudgetLine(row: BudgetRow, coveredCents: number): BudgetLine {
  const costCents = row.actualCents ?? row.estimateCents;
  return {
    ...row,
    costCents,
    coveredCents,
    leftCents: Math.max(0, costCents - coveredCents - row.paidCents),
  };
}

export function summarizeBudget(lines: BudgetLine[]): BudgetSummary {
  const sum = (pick: (line: BudgetLine) => number) =>
    lines.reduce((total, line) => total + pick(line), 0);
  return {
    costCents: sum((line) => line.costCents),
    // More than the cost can't reduce what's owed elsewhere.
    coveredCents: sum((line) => Math.min(line.coveredCents, line.costCents)),
    paidCents: sum((line) => line.paidCents),
    leftCents: sum((line) => line.leftCents),
  };
}

/** Promised and paid amounts per registry item. Unpaid holds don't count. */
export async function coveredByItem(
  partyId: string,
  injected?: Db,
): Promise<Map<string, number>> {
  const db = injected ?? getDb();
  const items = await listRegistryItems(partyId, "en", db);
  const claims = await db
    .select()
    .from(registryClaims)
    .where(
      and(
        eq(registryClaims.partyId, partyId),
        inArray(registryClaims.status, ["confirmed", "purchased"]),
        eq(registryClaims.isDuplicate, false),
      ),
    );
  const byId = new Map(items.map((item) => [item.id, item]));
  const covered = new Map<string, number>();
  for (const claim of claims) {
    const item = byId.get(claim.itemId);
    if (!item) continue;
    covered.set(item.id, (covered.get(item.id) ?? 0) + claimValue(claim, item));
  }
  return covered;
}

export async function listBudget(partyId: string, injected?: Db): Promise<BudgetLine[]> {
  const db = injected ?? getDb();
  const [rows, covered] = await Promise.all([
    db
      .select()
      .from(budgetItems)
      .where(eq(budgetItems.partyId, partyId))
      .orderBy(asc(budgetItems.sortOrder), asc(budgetItems.createdAt)),
    coveredByItem(partyId, db),
  ]);
  return rows.map((row) =>
    toBudgetLine(row, row.registryItemId ? (covered.get(row.registryItemId) ?? 0) : 0),
  );
}

export async function listRegistryOptions(partyId: string, injected?: Db) {
  return (injected ?? getDb())
    .select({
      id: registryItems.id,
      title: registryItems.title,
      sponsorshipKey: registryItems.sponsorshipKey,
    })
    .from(registryItems)
    .where(eq(registryItems.partyId, partyId))
    .orderBy(asc(registryItems.sortOrder));
}
