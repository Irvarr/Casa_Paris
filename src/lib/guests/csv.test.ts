import { describe, expect, it } from "vitest";

import { parseGuestCsv, splitCsvLine } from "./csv";

describe("splitCsvLine", () => {
  it("splits plain fields", () => {
    expect(splitCsvLine("a,b,c")).toEqual(["a", "b", "c"]);
  });

  it("honors quoted fields containing commas", () => {
    expect(splitCsvLine('"Ramírez, María",m@example.com')).toEqual([
      "Ramírez, María",
      "m@example.com",
    ]);
  });

  it('unescapes doubled quotes', () => {
    expect(splitCsvLine('"She said ""yes""",1')).toEqual([
      'She said "yes"',
      "1",
    ]);
  });

  it("accepts tabs and semicolons as separators", () => {
    expect(splitCsvLine("a\tb;c")).toEqual(["a", "b", "c"]);
  });
});

describe("parseGuestCsv", () => {
  it("reads a header row in any column order", () => {
    const { guests } = parseGuestCsv(
      ["Email,Name,Plus Ones", "ana@example.com,Ana López,2"].join("\n"),
    );

    expect(guests).toEqual([
      {
        fullName: "Ana López",
        email: "ana@example.com",
        phone: null,
        maxPlusOnes: 2,
      },
    ]);
  });

  it("falls back to positional parsing with no header", () => {
    const { guests } = parseGuestCsv("Ana López,ana@example.com,555-0100,2");

    expect(guests[0]).toEqual({
      fullName: "Ana López",
      email: "ana@example.com",
      phone: "555-0100",
      maxPlusOnes: 2,
    });
  });

  it("handles a name-only list", () => {
    const { guests } = parseGuestCsv("Ana López\nJavier Ruiz");

    expect(guests.map((g) => g.fullName)).toEqual(["Ana López", "Javier Ruiz"]);
    expect(guests.every((g) => g.email === null)).toBe(true);
    expect(guests.every((g) => g.maxPlusOnes === 0)).toBe(true);
  });

  it("strips a UTF-8 BOM and handles CRLF", () => {
    const { guests } = parseGuestCsv("﻿Name,Email\r\nAna,ana@example.com\r\n");

    expect(guests).toHaveLength(1);
    expect(guests[0].fullName).toBe("Ana");
  });

  it("lowercases emails", () => {
    const { guests } = parseGuestCsv("Name,Email\nAna,ANA@Example.COM");
    expect(guests[0].email).toBe("ana@example.com");
  });

  it("skips duplicate emails but keeps the first", () => {
    const { guests, skipped } = parseGuestCsv(
      ["Name,Email", "Ana,ana@example.com", "Ana again,ana@example.com"].join(
        "\n",
      ),
    );

    expect(guests).toHaveLength(1);
    expect(skipped).toEqual([{ line: 3, reason: "duplicate email" }]);
  });

  it("keeps a guest whose email is unusable, dropping just the address", () => {
    const { guests } = parseGuestCsv("Name,Email\nAna,not-an-email");

    expect(guests).toHaveLength(1);
    expect(guests[0].email).toBeNull();
  });

  it("skips rows with no name", () => {
    const { guests, skipped } = parseGuestCsv(
      ["Name,Email", ",orphan@example.com", "Ana,ana@example.com"].join("\n"),
    );

    expect(guests).toHaveLength(1);
    expect(skipped[0]).toEqual({ line: 2, reason: "no name" });
  });

  it("ignores blank lines", () => {
    const { guests } = parseGuestCsv("Name\n\nAna\n\n\nJavier\n");
    expect(guests).toHaveLength(2);
  });

  it("clamps an absurd plus-one count", () => {
    const { guests } = parseGuestCsv("Name,Plus Ones\nAna,9999");
    expect(guests[0].maxPlusOnes).toBe(20);
  });

  it("treats a non-numeric plus-one cell as zero", () => {
    const { guests } = parseGuestCsv("Name,Plus Ones\nAna,lots");
    expect(guests[0].maxPlusOnes).toBe(0);
  });

  it("does not mistake a header-less first row for a header", () => {
    const { guests } = parseGuestCsv("Ana López,ana@example.com");
    expect(guests).toHaveLength(1);
    expect(guests[0].fullName).toBe("Ana López");
  });

  it("caps the number of imported rows", () => {
    const rows = Array.from({ length: 1005 }, (_, i) => `Guest ${i}`).join("\n");
    const { guests, skipped } = parseGuestCsv(rows);

    expect(guests).toHaveLength(1000);
    expect(skipped).toHaveLength(5);
  });
});
