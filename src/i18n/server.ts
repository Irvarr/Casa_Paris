import { notFound } from "next/navigation";
import { lang } from "next/root-params";

import { isLocale, type Locale } from "./config";
import { getMessages, type Messages } from "./messages";

/** Language and messages for the page being rendered. Server Components only. */
export async function getI18n(): Promise<{ locale: Locale; t: Messages }> {
  const value = await lang();
  if (!isLocale(value)) notFound();
  return { locale: value, t: getMessages(value) };
}
