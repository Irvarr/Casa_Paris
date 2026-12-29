import { asc, eq } from "drizzle-orm";

import { getDb } from "@/db";
import { guests, seatingTables } from "@/db/schema";
import type { Db } from "@/db/seed/types";

import type { SeatingGuest, SeatingTable } from "./plan";

export async function listSeating(
  partyId: string,
  injected?: Db,
): Promise<{ tables: SeatingTable[]; guests: SeatingGuest[] }> {
  const db = injected ?? getDb();
  const [tables, people] = await Promise.all([
    db
      .select({
        id: seatingTables.id,
        name: seatingTables.name,
        capacity: seatingTables.capacity,
      })
      .from(seatingTables)
      .where(eq(seatingTables.partyId, partyId))
      .orderBy(asc(seatingTables.sortOrder), asc(seatingTables.createdAt)),
    db
      .select({
        id: guests.id,
        fullName: guests.fullName,
        rsvpStatus: guests.rsvpStatus,
        plusOnesCount: guests.plusOnesCount,
        maxPlusOnes: guests.maxPlusOnes,
        plusOneNames: guests.plusOneNames,
        dietaryNotes: guests.dietaryNotes,
        seatingTableId: guests.seatingTableId,
      })
      .from(guests)
      .where(eq(guests.partyId, partyId))
      .orderBy(asc(guests.fullName)),
  ]);
  return { tables, guests: people };
}
