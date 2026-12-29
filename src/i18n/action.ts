import "server-only";
import { headers } from "next/headers";

import { LOCALE_HEADER, toLocale, type Locale } from "./config";
import { getMessages, type Messages } from "./messages";

/**
 * Language and messages inside a Server Action, where route params aren't
 * available. The proxy stamps the header from the URL the form was posted to.
 */
export async function getActionI18n(): Promise<{ locale: Locale; t: Messages }> {
  const locale = toLocale((await headers()).get(LOCALE_HEADER));
  return { locale, t: getMessages(locale) };
}

/** Turns a Zod issue's message, used as a key, into readable text. */
export function errorText(
  t: Messages,
  issues: { message: string }[] | undefined,
): string {
  const key = issues?.[0]?.message ?? "";
  const known = t.errors as Record<string, string>;
  return known[key] ?? t.errors.checkForm;
}
