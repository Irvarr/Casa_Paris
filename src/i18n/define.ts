import { intlLocale, type Locale } from "./config";

export type MessageTree = { [key: string]: string | MessageTree | readonly (string | MessageTree)[] };

/** The same structure with literal strings widened, so translations can differ. */
export type Shape<T> = T extends string
  ? string
  : T extends readonly (infer U)[]
    ? Shape<U>[]
    : { [K in keyof T]: Shape<T[K]> };

/**
 * Keeps both languages of a namespace side by side. Spanish is checked against
 * the shape of English, so a missing or extra key fails the build.
 */
export function defineMessages<const T extends MessageTree>(messages: {
  en: T;
  es: Shape<NoInfer<T>>;
}): Record<Locale, Shape<T>> {
  return messages as unknown as Record<Locale, Shape<T>>;
}

/** Fills `{name}` placeholders. Unknown placeholders are left visible. */
export function fmt(
  template: string,
  values: Record<string, string | number>,
): string {
  return template.replace(/\{(\w+)\}/g, (whole, key: string) =>
    key in values ? String(values[key]) : whole,
  );
}

export function plural(
  locale: Locale,
  forms: { one: string; other: string },
  count: number,
  values: Record<string, string | number> = {},
): string {
  const rule = new Intl.PluralRules(intlLocale[locale]).select(count);
  return fmt(rule === "one" ? forms.one : forms.other, { count, ...values });
}
