import "server-only";
import { and, asc, eq, sql } from "drizzle-orm";

import { getDb } from "@/db";
import { guestInvites, guests, parties } from "@/db/schema";
import type { Db } from "@/db/seed/types";

export type RsvpStatus = "pending" | "yes" | "no" | "maybe";

export interface Guest {
  id: string;
  fullName: string;
  email: string | null;
  phone: string | null;
  inviteToken: string;
  maxPlusOnes: number;
  rsvpStatus: RsvpStatus;
  plusOnesCount: number;
  plusOneNames: string[];
  dietaryNotes: string | null;
  message: string | null;
  invitedAt: Date | null;
  respondedAt: Date | null;
  lastInviteStatus: string | null;
}

export interface RsvpSummary {
  total: number;
  yes: number;
  no: number;
  maybe: number;
  pending: number;
  /** Confirmed heads: everyone who said yes, plus their plus-ones. */
  attending: number;
  invited: number;
  bounced: number;
}

export async function listGuests(
  partyId: string,
  injected?: Db,
): Promise<Guest[]> {
  const db = injected ?? getDb();

  /**
   * Latest invite status per guest, so the dashboard can flag a bounced
   * address without a second round trip.
   */
  const latestInvite = db
    .select({
      guestId: guestInvites.guestId,
      status: sql<string>`(array_agg(${guestInvites.status} order by ${guestInvites.createdAt} desc))[1]`.as(
        "status",
      ),
    })
    .from(guestInvites)
    .groupBy(guestInvites.guestId)
    .as("latest_invite");

  const rows = await db
    .select({
      id: guests.id,
      fullName: guests.fullName,
      email: guests.email,
      phone: guests.phone,
      inviteToken: guests.inviteToken,
      maxPlusOnes: guests.maxPlusOnes,
      rsvpStatus: guests.rsvpStatus,
      plusOnesCount: guests.plusOnesCount,
      plusOneNames: guests.plusOneNames,
      dietaryNotes: guests.dietaryNotes,
      message: guests.message,
      invitedAt: guests.invitedAt,
      respondedAt: guests.respondedAt,
      lastInviteStatus: latestInvite.status,
    })
    .from(guests)
    .leftJoin(latestInvite, eq(latestInvite.guestId, guests.id))
    .where(eq(guests.partyId, partyId))
    .orderBy(asc(guests.fullName));

  return rows;
}

export function summarize(guestList: Guest[]): RsvpSummary {
  const summary: RsvpSummary = {
    total: guestList.length,
    yes: 0,
    no: 0,
    maybe: 0,
    pending: 0,
    attending: 0,
    invited: 0,
    bounced: 0,
  };

  for (const guest of guestList) {
    summary[guest.rsvpStatus] += 1;
    if (guest.rsvpStatus === "yes") {
      summary.attending += 1 + guest.plusOnesCount;
    }
    if (guest.invitedAt) summary.invited += 1;
    if (guest.lastInviteStatus === "bounced" || guest.lastInviteStatus === "failed") {
      summary.bounced += 1;
    }
  }

  return summary;
}

export interface RsvpInvitation {
  guestId: string;
  partyId: string;
  fullName: string;
  maxPlusOnes: number;
  rsvpStatus: RsvpStatus;
  plusOnesCount: number;
  plusOneNames: string[];
  dietaryNotes: string | null;
  message: string | null;
  partyName: string;
  eventType: "wedding" | "quinceanera";
  eventDate: string | null;
  eventLocation: string | null;
}

/**
 * Resolves a guest from their personal invite token.
 *
 * Per-guest tokens are what make the RSVP page work without accounts: the
 * token identifies exactly one guest, so a forwarded link can't be used to
 * answer on someone else's behalf.
 */
export async function getInvitationByToken(
  token: string,
  injected?: Db,
): Promise<RsvpInvitation | null> {
  const db = injected ?? getDb();

  const rows = await db
    .select({
      guestId: guests.id,
      partyId: guests.partyId,
      fullName: guests.fullName,
      maxPlusOnes: guests.maxPlusOnes,
      rsvpStatus: guests.rsvpStatus,
      plusOnesCount: guests.plusOnesCount,
      plusOneNames: guests.plusOneNames,
      dietaryNotes: guests.dietaryNotes,
      message: guests.message,
      partyName: parties.name,
      eventType: parties.eventType,
      eventDate: parties.eventDate,
      eventLocation: parties.eventLocation,
      deletedAt: parties.deletedAt,
    })
    .from(guests)
    .innerJoin(parties, eq(parties.id, guests.partyId))
    .where(eq(guests.inviteToken, token))
    .limit(1);

  const row = rows[0];
  // A deleted party's invites stop working rather than 500ing.
  if (!row || row.deletedAt) return null;

  const { deletedAt, ...invitation } = row;
  void deletedAt;
  return invitation;
}

export async function countGuests(
  partyId: string,
  injected?: Db,
): Promise<number> {
  const db = injected ?? getDb();
  const [row] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(guests)
    .where(eq(guests.partyId, partyId));
  return row?.count ?? 0;
}

export async function findGuestByEmail(
  partyId: string,
  email: string,
  injected?: Db,
): Promise<{ id: string } | null> {
  const db = injected ?? getDb();
  const rows = await db
    .select({ id: guests.id })
    .from(guests)
    .where(and(eq(guests.partyId, partyId), eq(guests.email, email)))
    .limit(1);
  return rows[0] ?? null;
}
