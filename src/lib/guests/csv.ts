/**
 * Guest-list CSV import.
 *
 * People paste this out of Numbers, Excel, or Google Sheets, so the parser has
 * to tolerate quoted fields, embedded commas, BOMs, CRLF, a header row that may
 * or may not be present, and columns in any order.
 */

export interface ParsedGuest {
  fullName: string;
  email: string | null;
  phone: string | null;
  maxPlusOnes: number;
}

export interface CsvParseResult {
  guests: ParsedGuest[];
  /** 1-based source line numbers that were skipped, with a reason. */
  skipped: { line: number; reason: string }[];
}

/** Splits one CSV line, honoring double-quoted fields and "" escapes. */
export function splitCsvLine(line: string): string[] {
  const fields: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];

    if (inQuotes) {
      if (char === '"') {
        if (line[i + 1] === '"') {
          current += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        current += char;
      }
      continue;
    }

    if (char === '"') {
      inQuotes = true;
    } else if (char === "," || char === "\t" || char === ";") {
      fields.push(current.trim());
      current = "";
    } else {
      current += char;
    }
  }

  fields.push(current.trim());
  return fields;
}

const NAME_HEADERS = ["name", "full name", "fullname", "guest", "guest name"];
const EMAIL_HEADERS = ["email", "e-mail", "email address"];
const PHONE_HEADERS = ["phone", "phone number", "mobile", "cell"];
const PLUS_ONE_HEADERS = [
  "plus ones",
  "plusones",
  "plus_ones",
  "max plus ones",
  "maxplusones",
  "guests",
  "+1s",
];

function looksLikeEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

interface ColumnMap {
  name: number;
  email: number;
  phone: number;
  plusOnes: number;
}

/** Detects a header row and maps columns; returns null when there isn't one. */
function detectHeader(fields: string[]): ColumnMap | null {
  const lower = fields.map((f) => f.toLowerCase().trim());
  const name = lower.findIndex((f) => NAME_HEADERS.includes(f));
  if (name === -1) return null;

  return {
    name,
    email: lower.findIndex((f) => EMAIL_HEADERS.includes(f)),
    phone: lower.findIndex((f) => PHONE_HEADERS.includes(f)),
    plusOnes: lower.findIndex((f) => PLUS_ONE_HEADERS.includes(f)),
  };
}

/**
 * Positional fallback for a file with no header: name first, then whichever
 * remaining field looks like an email, a number, or a phone.
 */
function parsePositional(fields: string[]): ParsedGuest | null {
  const fullName = fields[0]?.trim();
  if (!fullName) return null;

  let email: string | null = null;
  let phone: string | null = null;
  let maxPlusOnes = 0;

  for (const raw of fields.slice(1)) {
    const value = raw.trim();
    if (!value) continue;

    if (!email && looksLikeEmail(value)) {
      email = value.toLowerCase();
    } else if (/^\d{1,2}$/.test(value)) {
      maxPlusOnes = Number(value);
    } else if (!phone) {
      phone = value;
    }
  }

  return { fullName, email, phone, maxPlusOnes };
}

const MAX_ROWS = 1000;

export function parseGuestCsv(input: string): CsvParseResult {
  const guests: ParsedGuest[] = [];
  const skipped: { line: number; reason: string }[] = [];

  // Strip a UTF-8 BOM, then normalize CRLF and lone CR line endings.
  const text = input.replace(/^﻿/, "").replace(/\r\n?/g, "\n");
  const lines = text.split("\n");

  let columns: ColumnMap | null = null;
  let headerConsumed = false;
  const seenEmails = new Set<string>();

  for (const [index, line] of lines.entries()) {
    const lineNumber = index + 1;
    if (!line.trim()) continue;

    const fields = splitCsvLine(line);

    if (!headerConsumed) {
      headerConsumed = true;
      const detected = detectHeader(fields);
      if (detected) {
        columns = detected;
        continue;
      }
    }

    if (guests.length >= MAX_ROWS) {
      skipped.push({ line: lineNumber, reason: `over the ${MAX_ROWS}-row limit` });
      continue;
    }

    let guest: ParsedGuest | null;

    if (columns) {
      const fullName = fields[columns.name]?.trim() ?? "";
      const emailRaw =
        columns.email >= 0 ? (fields[columns.email]?.trim() ?? "") : "";
      const plusOnesRaw =
        columns.plusOnes >= 0 ? (fields[columns.plusOnes]?.trim() ?? "") : "";

      guest = fullName
        ? {
            fullName,
            email: emailRaw ? emailRaw.toLowerCase() : null,
            phone:
              columns.phone >= 0
                ? (fields[columns.phone]?.trim() || null)
                : null,
            maxPlusOnes: Number.isFinite(Number(plusOnesRaw))
              ? Math.max(0, Math.min(20, Number(plusOnesRaw) || 0))
              : 0,
          }
        : null;
    } else {
      guest = parsePositional(fields);
    }

    if (!guest) {
      skipped.push({ line: lineNumber, reason: "no name" });
      continue;
    }

    if (guest.email && !looksLikeEmail(guest.email)) {
      // Keep the guest, drop the unusable address rather than rejecting them.
      guest.email = null;
    }

    if (guest.email) {
      if (seenEmails.has(guest.email)) {
        skipped.push({ line: lineNumber, reason: "duplicate email" });
        continue;
      }
      seenEmails.add(guest.email);
    }

    guests.push(guest);
  }

  return { guests, skipped };
}
