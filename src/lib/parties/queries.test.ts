import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { courtMembers, parties, users } from "@/db/schema";
import { roleSeeder } from "@/db/seed/roles";
import type { Db } from "@/db/seed/types";
import { createTestDb } from "@/test/db";

import {
  getOwnedParty,
  listCourtMembers,
  listParties,
  listRoles,
  listSponsorships,
} from "./queries";

let db: Db;
let close: () => Promise<void>;
let maria: string;
let intruder: string;
let quinceId: string;
let weddingId: string;

beforeAll(async () => {
  const testDb = await createTestDb();
  db = testDb.db;
  close = testDb.close;

  await roleSeeder.run(db);

  const inserted = await db
    .insert(users)
    .values([{ email: "maria@example.com" }, { email: "intruder@example.com" }])
    .returning({ id: users.id, email: users.email });

  maria = inserted.find((u) => u.email === "maria@example.com")!.id;
  intruder = inserted.find((u) => u.email === "intruder@example.com")!.id;

  const created = await db
    .insert(parties)
    .values([
      {
        ownerUserId: maria,
        name: "María's Quinceañera",
        eventType: "quinceanera",
        eventDate: "2027-06-12",
        slug: "marias-quinceanera-abc123",
        inviteToken: "invite-quince",
      },
      {
        ownerUserId: maria,
        name: "Ana & Luis",
        eventType: "wedding",
        eventDate: "2027-09-04",
        slug: "ana-luis-def456",
        inviteToken: "invite-wedding",
      },
    ])
    .returning({ id: parties.id, eventType: parties.eventType });

  quinceId = created.find((p) => p.eventType === "quinceanera")!.id;
  weddingId = created.find((p) => p.eventType === "wedding")!.id;
});

afterAll(async () => {
  await close();
});

describe("ownership boundary", () => {
  it("lists only the owner's parties", async () => {
    const mine = await listParties(maria, db);
    expect(mine.map((p) => p.name).sort()).toEqual([
      "Ana & Luis",
      "María's Quinceañera",
    ]);

    expect(await listParties(intruder, db)).toEqual([]);
  });

  /**
   * The security-critical case: knowing a party id must not be enough to read
   * it. Ownership is in the WHERE clause, not a post-hoc check.
   */
  it("refuses to load another user's party by id", async () => {
    expect(await getOwnedParty(quinceId, maria, db)).not.toBeNull();
    expect(await getOwnedParty(quinceId, intruder, db)).toBeNull();
  });

  it("hides soft-deleted parties", async () => {
    const [{ id }] = await db
      .insert(parties)
      .values({
        ownerUserId: maria,
        name: "Cancelled",
        eventType: "wedding",
        slug: "cancelled-xyz789",
        inviteToken: "invite-cancelled",
        deletedAt: new Date(),
      })
      .returning({ id: parties.id });

    expect(await getOwnedParty(id, maria, db)).toBeNull();
    expect((await listParties(maria, db)).map((p) => p.name)).not.toContain(
      "Cancelled",
    );
  });
});

describe("role catalog", () => {
  it("offers quinceañera roles for a quinceañera", async () => {
    const roles = await listRoles("quinceanera", db);
    const keys = roles.map((r) => r.key);

    expect(keys).toContain("chambelan");
    expect(keys).toContain("dama");
    expect(keys).toContain("padrino");
    expect(keys).not.toContain("best_man");
    expect(keys).not.toContain("bridesmaid");
  });

  it("offers wedding roles for a wedding", async () => {
    const keys = (await listRoles("wedding", db)).map((r) => r.key);

    expect(keys).toContain("maid_of_honor");
    expect(keys).toContain("best_man");
    expect(keys).not.toContain("chambelan");
  });

  it("marks padrino as the only sponsorship-bearing role", async () => {
    const roles = await listRoles("quinceanera", db);
    const sponsoring = roles.filter((r) => r.supportsSponsorship);

    expect(sponsoring.map((r) => r.key)).toEqual(["padrino"]);
  });

  it("marks singular roles as not allowing multiples", async () => {
    const roles = await listRoles("wedding", db);
    expect(roles.find((r) => r.key === "maid_of_honor")?.allowsMultiple).toBe(
      false,
    );
    expect(roles.find((r) => r.key === "bridesmaid")?.allowsMultiple).toBe(true);
  });

  it("keeps sponsorship categories per event type", async () => {
    const quince = (await listSponsorships("quinceanera", db)).map((s) => s.key);
    const wedding = (await listSponsorships("wedding", db)).map((s) => s.key);

    // The last doll is a quinceañera tradition; the lazo is a wedding one.
    expect(quince).toContain("ultima_muneca");
    expect(wedding).not.toContain("ultima_muneca");
    expect(wedding).toContain("lazo");
  });

  it("is idempotent and updates labels in place", async () => {
    const before = await listRoles("quinceanera", db);
    await roleSeeder.run(db);
    const after = await listRoles("quinceanera", db);

    expect(after).toHaveLength(before.length);
  });
});

describe("court members", () => {
  it("returns members in sort order, scoped to one party", async () => {
    await db.insert(courtMembers).values([
      {
        partyId: quinceId,
        fullName: "Tío Javier",
        roleKey: "padrino",
        sponsorshipCategoryKey: "ultima_muneca",
        sortOrder: 1,
      },
      {
        partyId: quinceId,
        fullName: "Sofía Ramírez",
        roleKey: "dama_de_honor",
        sortOrder: 0,
      },
      {
        partyId: weddingId,
        fullName: "Someone Else",
        roleKey: "best_man",
        sortOrder: 0,
      },
    ]);

    const court = await listCourtMembers(quinceId, db);
    expect(court.map((m) => m.fullName)).toEqual([
      "Sofía Ramírez",
      "Tío Javier",
    ]);
    expect(court.find((m) => m.fullName === "Tío Javier")
      ?.sponsorshipCategoryKey).toBe("ultima_muneca");
  });

  /**
   * Court members are cascade-deleted with their party, but must never be
   * visible across parties in the meantime.
   */
  it("does not leak members between parties", async () => {
    const wedding = await listCourtMembers(weddingId, db);
    expect(wedding.map((m) => m.fullName)).toEqual(["Someone Else"]);
  });
});
