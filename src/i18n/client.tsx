"use client";

import NextLink from "next/link";
import {
  createContext,
  useContext,
  useMemo,
  type ComponentProps,
  type ReactNode,
} from "react";

import { defaultLocale, localePath, type Locale } from "./config";
import type { Messages } from "./messages";

interface I18nValue {
  locale: Locale;
  messages: Partial<Messages>;
}

const I18nContext = createContext<I18nValue>({
  locale: defaultLocale,
  messages: {},
});

/**
 * Hands client components only the namespaces they need, in one language.
 * Nested providers add to their parent's.
 */
export function I18nProvider({
  locale,
  messages = {},
  children,
}: {
  locale: Locale;
  messages?: Partial<Messages>;
  children: ReactNode;
}) {
  const parent = useContext(I18nContext);
  const value = useMemo(
    () => ({ locale, messages: { ...parent.messages, ...messages } }),
    [locale, messages, parent.messages],
  );
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useLocale(): Locale {
  return useContext(I18nContext).locale;
}

export function useMessages<K extends keyof Messages>(namespace: K): Messages[K] {
  const found = useContext(I18nContext).messages[namespace];
  if (!found) {
    throw new Error(`"${namespace}" messages were not given to an I18nProvider`);
  }
  return found as Messages[K];
}

/** `next/link` that keeps the visitor in their language. */
export function Link({
  href,
  ...rest
}: Omit<ComponentProps<typeof NextLink>, "href"> & { href: string }) {
  const locale = useLocale();
  return <NextLink href={localePath(locale, href)} {...rest} />;
}
