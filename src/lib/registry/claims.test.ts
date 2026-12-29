import { eq } from "drizzle-orm";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";

import {
  parties,
  registries,
  registryClaims,
  registryItems,
  users,
} from "@/db/schema";
import type { Db } from "@/db/seed/types";
import { createTestDb } from "@/test/db";

import { claimItem, expireHolds, markPurchased, releaseClaim } from "./claims";
import {
  getClaim,
  getPublicRegistry,
  listActiveClaims,
  listRegistryItems,
  summarizeRegistry,
} from "./queries";

let db: Db;
let close: () => Promise<void>;
let partyId: string;

beforeAll(async () => {
  ({ db, close } = await createTestDb());
  const [user] = await db
    .insert(users)
    .values({ email: "sofia@example.com" })
    .returning();
  const [party] = await db
    .insert(parties)
    .values({
      ownerUserId: user.id,
      eventType: "quinceanera",
      name: "Los XV de Sofía",
      slug: "sofia",
      inviteToken: "invite",
    })
    .returning();
  partyId = party.id;
  await db
    .insert(registries)
    .values({ partyId, token: "registry-token", isPublished: true });
});
afterAll(() => close());
beforeEach(async () => {
  await db.delete(registryItems);
});

async function addItem(values: Partial<typeof registryItems.$inferInsert> = {}) {
  const [item] = await db
    .insert(registryItems)
    .values({ partyId, kind: "link", title: "Tiara", ...values })
    .returning();
  return item;
}

const claim = (itemId: string, quantity = 1, sponsorName = "Elena") =>
  claimItem(db, { itemId, partyId, quantity, sponsorName, locale: "es" });

const claimedCount = async (id: string) =>
  (await db.select().from(registryItems).where(eq(registryItems.id, id)))[0]
    .claimedQuantity;

const lapse = (token: string) =>
  db
    .update(registryClaims)
    .set({ expiresAt: new Date(Date.now() - 1000) })
    .where(eq(registryClaims.claimToken, token));

describe("claimItem", () => {
  it("lets exactly one of ten racing sponsors take a single tiara", async () => {
    const item = await addItem();
    const results = await Promise.all(
      Array.from({ length: 10 }, (_, i) => claim(item.id, 1, `Padrino ${i}`)),
    );
    expect(results.filter(Boolean)).toHaveLength(1);
    expect(await claimedCount(item.id)).toBe(1);
    expect(await listActiveClaims(partyId, db)).toHaveLength(1);
  });

  it("lets padrinos share an item up to its limit", async () => {
    const item = await addItem({ kind: "in_person", quantity: 3 });
    expect(await claim(item.id, 2)).not.toBeNull();
    expect(await claim(item.id, 2)).toBeNull();
    expect(await claim(item.id, 1)).not.toBeNull();
    expect(await claimedCount(item.id)).toBe(3);
  });

  it("confirms an in-person promise at once and holds a purchase for a day", async () => {
    const dj = await addItem({ kind: "in_person", title: "DJ" });
    const tiara = await addItem();
    expect((await claim(dj.id))?.status).toBe("confirmed");
    expect((await claim(tiara.id))?.status).toBe("reserved");

    const claims = await listActiveClaims(partyId, db);
    const held = claims.find((c) => c.itemId === tiara.id);
    const hours = (held!.expiresAt!.getTime() - Date.now()) / 3_600_000;
    expect(hours).toBeGreaterThan(23.9);
    expect(hours).toBeLessThan(24.1);
    expect(claims.find((c) => c.itemId === dj.id)?.expiresAt).toBeNull();
  });

  it("refuses hidden items and items from another event", async () => {
    const hidden = await addItem({ isHidden: true });
    expect(await claim(hidden.id)).toBeNull();

    const item = await addItem();
    const foreign = await claimItem(db, {
      itemId: item.id,
      partyId: "00000000-0000-4000-8000-000000000000",
      quantity: 1,
      sponsorName: "X",
      locale: "en",
    });
    expect(foreign).toBeNull();
    expect(await claimedCount(item.id)).toBe(0);
  });
});

describe("holds", () => {
  it("frees an unpaid item after the hold, for someone else to take", async () => {
    const item = await addItem();
    const first = await claim(item.id);
    expect(await expireHolds(db, partyId)).toBe(0);
    await lapse(first!.claimToken);

    const [view] = await listRegistryItems(partyId, "en", db);
    expect(view.claimedQuantity).toBe(0);
    expect(await claim(item.id, 1, "Rosa")).not.toBeNull();
    expect((await getClaim(first!.claimToken, "en", db))?.claim.status).toBe("expired");
  });

  it("releases once, however many times it's asked", async () => {
    const item = await addItem({ quantity: 2 });
    const first = await claim(item.id);
    await claim(item.id);
    expect(await releaseClaim(db, { token: first!.claimToken })).toBe(true);
    expect(await releaseClaim(db, { token: first!.claimToken })).toBe(false);
    expect(await claimedCount(item.id)).toBe(1);
  });

  it("won't let a sponsor's link undo a paid gift", async () => {
    const item = await addItem();
    const taken = await claim(item.id);
    await markPurchased(db, taken!.claimToken);
    expect(await releaseClaim(db, { token: taken!.claimToken })).toBe(false);
    expect(
      await releaseClaim(db, { token: taken!.claimToken }, { evenIfPurchased: true }),
    ).toBe(true);
    expect(await claimedCount(item.id)).toBe(0);
  });

  it("only releases claims that belong to the event", async () => {
    const item = await addItem();
    await claim(item.id);
    const [row] = await listActiveClaims(partyId, db);
    const other = "00000000-0000-4000-8000-000000000000";
    expect(await releaseClaim(db, { id: row.id, partyId: other })).toBe(false);
    expect(await releaseClaim(db, { id: row.id, partyId })).toBe(true);
  });
});

describe("markPurchased", () => {
  it("is counted once when it arrives twice", async () => {
    const item = await addItem();
    const taken = await claim(item.id);
    expect(await markPurchased(db, taken!.claimToken, { amountCents: 9900 })).toBeTruthy();
    expect(await markPurchased(db, taken!.claimToken, { amountCents: 9900 })).toBeNull();
    expect(await claimedCount(item.id)).toBe(1);
  });

  it("takes the item back when a late payment finds it free", async () => {
    const item = await addItem();
    const taken = await claim(item.id);
    await lapse(taken!.claimToken);
    await expireHolds(db, partyId);
    await markPurchased(db, taken!.claimToken);

    const [row] = await listActiveClaims(partyId, db);
    expect(row).toMatchObject({ status: "purchased", isDuplicate: false });
    expect(await claimedCount(item.id)).toBe(1);
  });

  it("flags a late payment as a duplicate when someone else has the item", async () => {
    const item = await addItem();
    const late = await claim(item.id);
    await lapse(late!.claimToken);
    await expireHolds(db, partyId);
    await claim(item.id, 1, "Rosa");
    await markPurchased(db, late!.claimToken);

    const found = await getClaim(late!.claimToken, "en", db);
    expect(found?.claim).toMatchObject({ status: "purchased", isDuplicate: true });
    expect(await claimedCount(item.id)).toBe(1);

    // Refunding the duplicate must not free the item Rosa still holds.
    await releaseClaim(db, { token: late!.claimToken }, { evenIfPurchased: true });
    expect(await claimedCount(item.id)).toBe(1);
  });
});

describe("public registry", () => {
  it("is hidden until published and after the event is deleted", async () => {
    expect((await getPublicRegistry("registry-token", db))?.party.name).toBe(
      "Los XV de Sofía",
    );
    expect(await getPublicRegistry("wrong", db)).toBeNull();

    await db.update(registries).set({ isPublished: false });
    expect(await getPublicRegistry("registry-token", db)).toBeNull();
    await db.update(registries).set({ isPublished: true });

    await db.update(parties).set({ deletedAt: new Date() });
    expect(await getPublicRegistry("registry-token", db)).toBeNull();
    await db.update(parties).set({ deletedAt: null });
  });
});

describe("summarizeRegistry", () => {
  it("splits a shared cost and leaves unpaid holds out of the total", async () => {
    const cake = await addItem({ kind: "in_person", quantity: 3, priceCents: 60000 });
    const tiara = await addItem({ priceCents: 12000 });
    await claim(cake.id, 1);
    await claim(tiara.id, 1);

    const items = await listRegistryItems(partyId, "en", db);
    const claims = await listActiveClaims(partyId, db);
    expect(summarizeRegistry(items, claims)).toEqual({
      total: 2,
      covered: 1,
      open: 1,
      coveredCents: 20000,
    });
  });
});
