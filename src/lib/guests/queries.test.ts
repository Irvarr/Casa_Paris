import { eq } from "drizzle-orm";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { guestInvites, guests, parties, users } from "@/db/schema";
import type { Db } from "@/db/seed/types";
import { createTestDb } from "@/test/db";

import {
  getInvitationByToken,
  listGuests,
  summarize,
  type Guest,
} from "./queries";

let db: Db;
let close: () => Promise<void>;
let partyId: string;
let otherPartyId: string;

function guest(overrides: Partial<Guest>): Guest {
  return {
    id: "x",
    fullName: "Someone",
    email: null,
    phone: null,
    inviteToken: "t",
    maxPlusOnes: 0,
    rsvpStatus: "pending",
    plusOnesCount: 0,
    plusOneNames: [],
    dietaryNotes: null,
    message: null,
    invitedAt: null,
    respondedAt: null,
    lastInviteStatus: null,
    ...overrides,
  };
}

beforeAll(async () => {
  const testDb = await createTestDb();
  db = testDb.db;
  close = testDb.close;

  const [owner] = await db
    .insert(users)
    .values({ email: "owner@example.com" })
    .returning({ id: users.id });

  const created = await db
    .insert(parties)
    .values([
      {
        ownerUserId: owner.id,
        name: "Ana & Luis",
        eventType: "wedding",
        eventDate: "2027-09-04",
        slug: "ana-luis-1",
        inviteToken: "party-1",
      },
      {
        ownerUserId: owner.id,
        name: "Other",
        eventType: "wedding",
        slug: "other-2",
        inviteToken: "party-2",
      },
    ])
    .returning({ id: parties.id, slug: parties.slug });

  partyId = created.find((p) => p.slug === "ana-luis-1")!.id;
  otherPartyId = created.find((p) => p.slug === "other-2")!.id;

  await db.insert(guests).values([
    {
      partyId,
      fullName: "Ana López",
      email: "ana@example.com",
      inviteToken: "guest-ana",
      maxPlusOnes: 2,
      rsvpStatus: "yes",
      plusOnesCount: 2,
      invitedAt: new Date(),
    },
    {
      partyId,
      fullName: "Javier Ruiz",
      email: "javier@example.com",
      inviteToken: "guest-javier",
      rsvpStatus: "no",
      invitedAt: new Date(),
    },
    {
      partyId,
      fullName: "Rosa Díaz",
      inviteToken: "guest-rosa",
      rsvpStatus: "pending",
    },
    {
      partyId: otherPartyId,
      fullName: "Not Yours",
      inviteToken: "guest-other",
    },
  ]);
});

afterAll(async () => {
  await close();
});

describe("summarize", () => {
  it("counts plus-ones toward the attending head count", () => {
    const summary = summarize([
      guest({ rsvpStatus: "yes", plusOnesCount: 2 }),
      guest({ rsvpStatus: "yes", plusOnesCount: 0 }),
      guest({ rsvpStatus: "no", plusOnesCount: 3 }),
      guest({ rsvpStatus: "maybe" }),
      guest({ rsvpStatus: "pending" }),
    ]);

    // 3 + 1 for the two yeses. A declined guest's plus-ones never count.
    expect(summary.attending).toBe(4);
    expect(summary.yes).toBe(2);
    expect(summary.no).toBe(1);
    expect(summary.maybe).toBe(1);
    expect(summary.pending).toBe(1);
    expect(summary.total).toBe(5);
  });

  it("counts bounced and failed invites as undelivered", () => {
    const summary = summarize([
      guest({ lastInviteStatus: "delivered", invitedAt: new Date() }),
      guest({ lastInviteStatus: "bounced", invitedAt: new Date() }),
      guest({ lastInviteStatus: "failed", invitedAt: new Date() }),
      guest({ lastInviteStatus: null }),
    ]);

    expect(summary.invited).toBe(3);
    expect(summary.bounced).toBe(2);
  });

  it("handles an empty guest list", () => {
    const summary = summarize([]);
    expect(summary.total).toBe(0);
    expect(summary.attending).toBe(0);
  });
});

describe("listGuests", () => {
  it("returns only the party's guests", async () => {
    const list = await listGuests(partyId, db);
    expect(list.map((g) => g.fullName)).toEqual([
      "Ana López",
      "Javier Ruiz",
      "Rosa Díaz",
    ]);
  });

  it("surfaces the most recent invite status per guest", async () => {
    const [ana] = await db
      .select({ id: guests.id })
      .from(guests)
      .where(eq(guests.inviteToken, "guest-ana"));

    await db.insert(guestInvites).values([
      {
        guestId: ana.id,
        partyId,
        status: "sent",
        resendMessageId: "msg-1",
        createdAt: new Date("2026-01-01T10:00:00Z"),
      },
      {
        guestId: ana.id,
        partyId,
        status: "bounced",
        resendMessageId: "msg-2",
        createdAt: new Date("2026-01-02T10:00:00Z"),
      },
    ]);

    const list = await listGuests(partyId, db);
    const anaRow = list.find((g) => g.fullName === "Ana López");
    expect(anaRow?.lastInviteStatus).toBe("bounced");

    // Guests with no invite log stay null rather than dropping out of the join.
    expect(list.find((g) => g.fullName === "Rosa Díaz")?.lastInviteStatus).toBe(
      null,
    );
    expect(list).toHaveLength(3);
  });
});

describe("getInvitationByToken", () => {
  it("resolves a guest and their event", async () => {
    const invitation = await getInvitationByToken("guest-ana", db);
    expect(invitation?.fullName).toBe("Ana López");
    expect(invitation?.partyName).toBe("Ana & Luis");
    expect(invitation?.maxPlusOnes).toBe(2);
  });

  it("returns null for an unknown token", async () => {
    expect(await getInvitationByToken("nope", db)).toBeNull();
  });

  /**
   * Invites must stop working when the owner deletes the event, rather than
   * resolving to a party that no longer appears anywhere.
   */
  it("returns null once the party is soft-deleted", async () => {
    await db
      .update(parties)
      .set({ deletedAt: new Date() })
      .where(eq(parties.id, otherPartyId));

    expect(await getInvitationByToken("guest-other", db)).toBeNull();
  });
});
