import { describe, expect, it } from "vitest";

import { chairs, planSeating, type SeatingGuest } from "./plan";

const guest = (id: string, values: Partial<SeatingGuest> = {}): SeatingGuest => ({
  id,
  fullName: id,
  rsvpStatus: "yes",
  plusOnesCount: 0,
  maxPlusOnes: 0,
  plusOneNames: [],
  dietaryNotes: null,
  seatingTableId: null,
  ...values,
});

describe("chairs", () => {
  it("counts who's really coming, and assumes the most until they reply", () => {
    expect(chairs(guest("a", { plusOnesCount: 1, maxPlusOnes: 4 }))).toBe(2);
    expect(chairs(guest("a", { rsvpStatus: "pending", maxPlusOnes: 4 }))).toBe(5);
    expect(chairs(guest("a", { rsvpStatus: "maybe", maxPlusOnes: 1 }))).toBe(2);
    expect(chairs(guest("a", { rsvpStatus: "no", plusOnesCount: 3 }))).toBe(0);
  });
});

describe("planSeating", () => {
  it("frees the chairs of someone who declines after being seated", () => {
    const tables = [{ id: "t1", name: "1", capacity: 2 }];
    const plan = planSeating(tables, [
      guest("a", { seatingTableId: "t1", plusOnesCount: 1 }),
      guest("b", { seatingTableId: "t1", rsvpStatus: "no" }),
      guest("c"),
      guest("d", { seatingTableId: "deleted-table" }),
    ]);
    expect(plan.tables[0]).toMatchObject({ used: 2 });
    expect(plan.unseated.map((g) => g.id)).toEqual(["c", "d"]);
    expect(plan).toMatchObject({ chairsNeeded: 4, seated: 2 });
  });
});
