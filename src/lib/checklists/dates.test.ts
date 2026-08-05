import { describe, expect, it } from "vitest";

import {
  dueDateFor,
  formatCalendarDate,
  milestoneLabel,
  parseCalendarDate,
  subtractMonths,
} from "./dates";

describe("parseCalendarDate", () => {
  it("accepts a valid date", () => {
    expect(parseCalendarDate("2027-06-12")).toEqual({
      year: 2027,
      month: 6,
      day: 12,
    });
  });

  it("rejects malformed input", () => {
    expect(parseCalendarDate("June 12 2027")).toBeNull();
    expect(parseCalendarDate("2027-6-12")).toBeNull();
    expect(parseCalendarDate("")).toBeNull();
  });

  it("rejects impossible dates", () => {
    expect(parseCalendarDate("2027-13-01")).toBeNull();
    expect(parseCalendarDate("2027-02-30")).toBeNull();
    // 2027 is not a leap year.
    expect(parseCalendarDate("2027-02-29")).toBeNull();
    expect(parseCalendarDate("2028-02-29")).not.toBeNull();
  });
});

describe("subtractMonths", () => {
  it("subtracts within the same year", () => {
    expect(subtractMonths("2027-09-04", 3)).toBe("2027-06-04");
  });

  it("crosses a year boundary", () => {
    expect(subtractMonths("2027-06-12", 12)).toBe("2026-06-12");
    expect(subtractMonths("2027-02-10", 3)).toBe("2026-11-10");
  });

  /**
   * The case naive date math gets wrong: subtracting months from the 31st
   * must clamp into the target month, not roll into the next one.
   */
  it("clamps to the end of a shorter target month", () => {
    expect(subtractMonths("2027-08-31", 6)).toBe("2027-02-28");
    expect(subtractMonths("2027-03-31", 1)).toBe("2027-02-28");
    expect(subtractMonths("2027-07-31", 1)).toBe("2027-06-30");
  });

  it("clamps to February 29 in a leap year", () => {
    expect(subtractMonths("2028-08-31", 6)).toBe("2028-02-29");
  });

  it("returns the same date for zero months", () => {
    expect(subtractMonths("2027-06-12", 0)).toBe("2027-06-12");
  });

  it("returns null on invalid input", () => {
    expect(subtractMonths("nope", 3)).toBeNull();
  });
});

describe("dueDateFor", () => {
  it("computes a due date from the event date", () => {
    expect(dueDateFor("2027-06-12", 12)).toBe("2026-06-12");
  });

  it("returns null when the event has no date yet", () => {
    expect(dueDateFor(null, 12)).toBeNull();
  });

  it("returns null for a task with no milestone", () => {
    expect(dueDateFor("2027-06-12", null)).toBeNull();
  });
});

describe("formatCalendarDate", () => {
  /**
   * Formatting must not shift the day. Rendering a bare date through a local
   * time zone is the classic off-by-one.
   */
  it("renders the same calendar day regardless of server time zone", () => {
    expect(formatCalendarDate("2027-01-01")).toBe("Jan 1, 2027");
    expect(formatCalendarDate("2027-12-31")).toBe("Dec 31, 2027");
  });

  it("returns null for missing or invalid dates", () => {
    expect(formatCalendarDate(null)).toBeNull();
    expect(formatCalendarDate("nope")).toBeNull();
  });
});

describe("milestoneLabel", () => {
  it("labels each milestone", () => {
    expect(milestoneLabel(12)).toBe("12 months out");
    expect(milestoneLabel(1)).toBe("Final month");
    expect(milestoneLabel(0)).toBe("Event week");
    expect(milestoneLabel(null)).toBe("Anytime");
  });
});
