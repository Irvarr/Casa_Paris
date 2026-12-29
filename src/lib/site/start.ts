import { localePath, type Locale } from "@/i18n/config";

/**
 * Where "Start planning" leads: a new event, through sign-in when needed. The
 * login page skips itself for someone already signed in.
 */
export function startPath(locale: Locale, type?: "wedding" | "quinceanera"): string {
  const next = localePath(
    locale,
    `/dashboard/parties/new${type === "wedding" ? "?type=wedding" : ""}`,
  );
  return `/login?next=${encodeURIComponent(next)}`;
}
