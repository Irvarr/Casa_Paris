import { intlLocale, type Locale } from "./config";

/**
 * Formats a bare `YYYY-MM-DD`. Pinned to UTC on both sides because this is a
 * calendar date: letting the server's zone in turns June 1 into May 31.
 */
export function formatDate(
  value: string | null,
  locale: Locale,
  style: "long" | "full" | "short" = "long",
): string | null {
  if (!value) return null;
  const options: Intl.DateTimeFormatOptions =
    style === "full"
      ? { weekday: "long", month: "long", day: "numeric", year: "numeric" }
      : style === "short"
        ? { month: "short", day: "numeric" }
        : { month: "long", day: "numeric", year: "numeric" };
  return new Date(`${value}T00:00:00Z`).toLocaleDateString(intlLocale[locale], {
    ...options,
    timeZone: "UTC",
  });
}

/** "18:30" as "6:30 PM". Wall-clock time at the venue, so no zone is applied. */
export function formatTime(value: string, locale: Locale): string | null {
  if (!/^\d{2}:\d{2}$/.test(value)) return null;
  return new Date(`2000-01-01T${value}:00Z`).toLocaleTimeString(intlLocale[locale], {
    hour: "numeric",
    minute: "2-digit",
    timeZone: "UTC",
  });
}

/** Whole days from today to a calendar date; negative once it has passed. */
export function daysUntil(value: string, now = new Date()): number {
  const today = now.toISOString().slice(0, 10);
  return Math.round((Date.parse(value) - Date.parse(today)) / 86_400_000);
}

export function formatMoney(
  cents: number,
  locale: Locale,
  currency = "USD",
): string {
  const whole = cents % 100 === 0;
  return new Intl.NumberFormat(intlLocale[locale], {
    style: "currency",
    currency,
    minimumFractionDigits: whole ? 0 : 2,
    maximumFractionDigits: whole ? 0 : 2,
  }).format(cents / 100);
}

/** Parses "1,250.50" or "$1250" into cents. Null when it isn't an amount. */
export function parseMoney(input: string | null | undefined): number | null {
  const cleaned = (input ?? "").replace(/[$,\s]/g, "");
  if (!/^\d{1,8}(\.\d{1,2})?$/.test(cleaned)) return null;
  return Math.round(Number(cleaned) * 100);
}
