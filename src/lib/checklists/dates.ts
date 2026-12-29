import { intlLocale, type Locale } from "@/i18n/config";

/**
 * Milestone date math.
 *
 * All dates here are calendar dates (`YYYY-MM-DD`), never timestamps — a
 * checklist due date has no time zone, and running it through `Date` in a
 * server's local zone is how "12 months before June 1" becomes May 31.
 */

function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

function daysInMonth(year: number, month: number): number {
  const lengths = [31, isLeapYear(year) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  return lengths[month - 1];
}

function pad(value: number): string {
  return String(value).padStart(2, "0");
}

export function parseCalendarDate(
  value: string,
): { year: number; month: number; day: number } | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  if (month < 1 || month > 12) return null;
  if (day < 1 || day > daysInMonth(year, month)) return null;

  return { year, month, day };
}

/**
 * Subtracts whole months from a calendar date, clamping to the end of the
 * target month. Six months before August 31 is February 28 (or 29), not
 * March 3.
 */
export function subtractMonths(date: string, months: number): string | null {
  const parsed = parseCalendarDate(date);
  if (!parsed) return null;

  const totalMonths = parsed.year * 12 + (parsed.month - 1) - months;
  const year = Math.floor(totalMonths / 12);
  const month = (totalMonths % 12) + 1;
  const day = Math.min(parsed.day, daysInMonth(year, month));

  return `${year}-${pad(month)}-${pad(day)}`;
}

/**
 * Due date for a template task. Returns null when the event has no date yet —
 * the task is still created, just without a deadline.
 */
export function dueDateFor(
  eventDate: string | null,
  monthsBefore: number | null,
): string | null {
  if (!eventDate || monthsBefore === null) return null;
  return subtractMonths(eventDate, monthsBefore);
}

export function formatCalendarDate(
  value: string | null,
  locale: Locale = "en",
): string | null {
  const parsed = value ? parseCalendarDate(value) : null;
  if (!parsed) return null;

  return new Date(Date.UTC(parsed.year, parsed.month - 1, parsed.day))
    .toLocaleDateString(intlLocale[locale], {
      month: "short",
      day: "numeric",
      year: "numeric",
      timeZone: "UTC",
    });
}

const milestones: Record<Locale, [string, string, string, string]> = {
  en: ["Anytime", "Event week", "Final month", "{n} months out"],
  es: ["En cualquier momento", "La semana del evento", "El último mes", "{n} meses antes"],
};

/** Milestone grouping label, e.g. "12 months out" / "Final month". */
export function milestoneLabel(
  monthsBefore: number | null,
  locale: Locale = "en",
): string {
  const [anytime, week, month, months] = milestones[locale];
  if (monthsBefore === null) return anytime;
  if (monthsBefore === 0) return week;
  if (monthsBefore === 1) return month;
  return months.replace("{n}", String(monthsBefore));
}
