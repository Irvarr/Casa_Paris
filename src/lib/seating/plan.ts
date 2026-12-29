export interface SeatingGuest {
  id: string;
  fullName: string;
  rsvpStatus: "pending" | "yes" | "maybe" | "no";
  plusOnesCount: number;
  maxPlusOnes: number;
  plusOneNames: string[];
  dietaryNotes: string | null;
  seatingTableId: string | null;
}

export interface SeatingTable {
  id: string;
  name: string;
  capacity: number;
}

/**
 * Chairs to keep for a guest. Until they reply, everyone they may bring is
 * counted, so the room never comes up short.
 */
export function chairs(guest: SeatingGuest): number {
  if (guest.rsvpStatus === "no") return 0;
  return 1 + (guest.rsvpStatus === "yes" ? guest.plusOnesCount : guest.maxPlusOnes);
}

export interface SeatedTable extends SeatingTable {
  guests: SeatingGuest[];
  used: number;
}

export function planSeating(
  tables: SeatingTable[],
  guests: SeatingGuest[],
): { tables: SeatedTable[]; unseated: SeatingGuest[]; chairsNeeded: number; seated: number } {
  // A guest who declines leaves the plan by themselves.
  const coming = guests.filter((guest) => guest.rsvpStatus !== "no");
  const seatedTables = tables.map((table) => {
    const here = coming.filter((guest) => guest.seatingTableId === table.id);
    return {
      ...table,
      guests: here,
      used: here.reduce((sum, guest) => sum + chairs(guest), 0),
    };
  });
  const known = new Set(tables.map((table) => table.id));

  return {
    tables: seatedTables,
    unseated: coming.filter(
      (guest) => !guest.seatingTableId || !known.has(guest.seatingTableId),
    ),
    chairsNeeded: coming.reduce((sum, guest) => sum + chairs(guest), 0),
    seated: seatedTables.reduce((sum, table) => sum + table.used, 0),
  };
}
