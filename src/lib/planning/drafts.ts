import { and, eq, gt, lt } from "drizzle-orm";

import { getDb } from "@/db";
import {
  budgetItems,
  courtMembers,
  parties,
  planningDrafts,
  registryItems,
} from "@/db/schema";
import type { Db } from "@/db/seed/types";
import type { Party } from "@/lib/parties/queries";
import { ensureRegistry } from "@/lib/registry/queries";
import { generateSecretToken, hashToken } from "@/lib/tokens";

import { planningDraftSchema, type PlanningDraft } from "./draft";
import { sponsorships } from "./sponsorships";

const KEEP_DAYS = 7;

export async function createDraft(draft: PlanningDraft, injected?: Db): Promise<string> {
  const db = injected ?? getDb();
  const token = generateSecretToken(18);
  // Clearing old ones here means abandoned names don't pile up.
  await db.delete(planningDrafts).where(lt(planningDrafts.expiresAt, new Date()));
  await db.insert(planningDrafts).values({
    tokenHash: hashToken(token),
    content: draft,
    expiresAt: new Date(Date.now() + KEEP_DAYS * 86_400_000),
  });
  return token;
}

export async function readDraft(
  token: unknown,
  injected?: Db,
): Promise<PlanningDraft | null> {
  if (typeof token !== "string" || token.length < 10 || token.length > 100) return null;
  const [row] = await (injected ?? getDb())
    .select({ content: planningDrafts.content })
    .from(planningDrafts)
    .where(
      and(
        eq(planningDrafts.tokenHash, hashToken(token)),
        gt(planningDrafts.expiresAt, new Date()),
      ),
    );
  const parsed = planningDraftSchema.safeParse(row?.content);
  return parsed.success ? parsed.data : null;
}

/** Deletes the draft and returns it, so it can only be used once. */
export async function takeDraft(token: unknown, injected?: Db): Promise<PlanningDraft | null> {
  const db = injected ?? getDb();
  const draft = await readDraft(token, db);
  if (!draft) return null;
  const taken = await db
    .delete(planningDrafts)
    .where(eq(planningDrafts.tokenHash, hashToken(String(token))))
    .returning({ tokenHash: planningDrafts.tokenHash });
  return taken.length > 0 ? draft : null;
}

/** Turns a saved tool into real registry, court and budget entries. */
export async function applyDraft(
  party: Pick<Party, "id" | "eventType" | "locale">,
  draft: PlanningDraft,
  injected?: Db,
): Promise<void> {
  const db = injected ?? getDb();
  // The event type may have been changed on the form since the draft was made.
  const catalog = new Map(
    sponsorships
      .filter((row) => row.eventType === party.eventType)
      .map((row) => [row.key, row]),
  );

  if (draft.sponsors.length > 0) {
    await ensureRegistry(party.id, db);
    const known = draft.sponsors.map((sponsor) => ({
      ...sponsor,
      entry: sponsor.key ? catalog.get(sponsor.key) : undefined,
    }));

    const named = known.filter((sponsor) => sponsor.name);
    const members =
      named.length > 0
        ? await db
            .insert(courtMembers)
            .values(
              named.map((sponsor, index) => ({
                partyId: party.id,
                fullName: sponsor.name,
                roleKey: "padrino",
                sponsorshipCategoryKey: sponsor.entry?.key ?? null,
                sortOrder: index,
              })),
            )
            .returning({ id: courtMembers.id })
        : [];
    const memberOf = new Map(named.map((sponsor, i) => [sponsor, members[i].id]));

    await db.insert(registryItems).values(
      known.map((sponsor, index) => ({
        partyId: party.id,
        kind: "in_person" as const,
        sponsorshipKey: sponsor.entry?.key ?? null,
        title: sponsor.entry
          ? party.locale === "es"
            ? sponsor.entry.labelEs
            : sponsor.entry.label
          : sponsor.title,
        assignedCourtMemberId: memberOf.get(sponsor) ?? null,
        sortOrder: sponsor.entry?.sortOrder ?? 1000 + index,
      })),
    );
  }

  if (draft.lines.length > 0) {
    await db.insert(budgetItems).values(
      draft.lines.map((line, index) => ({
        partyId: party.id,
        name: line.name,
        estimateCents: line.estimateCents,
        sortOrder: index,
      })),
    );
  }
  if (draft.totalCents) {
    await db
      .update(parties)
      .set({ budgetCents: draft.totalCents })
      .where(eq(parties.id, party.id));
  }
}
