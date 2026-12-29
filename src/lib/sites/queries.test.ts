import { eq } from "drizzle-orm";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { eventSites, guests, parties, registries, users } from "@/db/schema";
import type { Db } from "@/db/seed/types";
import type { Party } from "@/lib/parties/queries";
import { createTestDb } from "@/test/db";

import { ensureSite, getGuestForSite, getSiteBySlug } from "./queries";

let db: Db;
let close: () => Promise<void>;
let party: Party;
let otherId: string;

beforeAll(async () => {
  ({ db, close } = await createTestDb());
  const [user] = await db.insert(users).values({ email: "a@example.com" }).returning();
  const base = { ownerUserId: user.id, eventType: "quinceanera" as const };
  const rows = await db
    .insert(parties)
    .values([
      { ...base, name: "XV", slug: "xv-one", inviteToken: "1", locale: "es" },
      { ...base, name: "Other", slug: "other", inviteToken: "2" },
    ])
    .returning();
  party = rows[0] as unknown as Party;
  otherId = rows[1].id;
});
afterAll(() => close());

describe("event site", () => {
  it("starts private, in the event's language, and is created once", async () => {
    const site = await ensureSite(party, db);
    expect(site).toMatchObject({ slug: "xv-one", isPublished: false, passcode: null });
    expect(site.content.schedule[0].title).toBe("Misa de acción de gracias");
    expect(site.content.showCourt).toBe(false);
    await ensureSite(party, db);
    expect(await db.select().from(eventSites)).toHaveLength(1);
  });

  it("only offers the registry once that's published", async () => {
    await db.insert(registries).values({ partyId: party.id, token: "reg" });
    expect((await getSiteBySlug("xv-one", db))?.registryToken).toBeNull();
    await db.update(registries).set({ isPublished: true });
    expect((await getSiteBySlug("xv-one", db))?.registryToken).toBe("reg");
  });

  it("survives stored content it doesn't recognize", async () => {
    await db.update(eventSites).set({ content: { schedule: "nonsense" } });
    expect((await getSiteBySlug("xv-one", db))?.site.content.schedule).toEqual([]);
  });

  it("recognizes only this event's guests", async () => {
    await db.insert(guests).values([
      { partyId: party.id, fullName: "Rosa", inviteToken: "mine" },
      { partyId: otherId, fullName: "Luis", inviteToken: "theirs" },
    ]);
    expect((await getGuestForSite(party.id, "mine", db))?.fullName).toBe("Rosa");
    expect(await getGuestForSite(party.id, "theirs", db)).toBeNull();
  });

  it("disappears when the event is deleted", async () => {
    await db.update(parties).set({ deletedAt: new Date() }).where(eq(parties.id, party.id));
    expect(await getSiteBySlug("xv-one", db)).toBeNull();
  });
});
