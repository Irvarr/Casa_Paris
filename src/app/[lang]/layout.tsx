import type { Metadata, Viewport } from "next";
import { Bodoni_Moda, Figtree } from "next/font/google";
import type { ReactNode } from "react";

import { locales } from "@/i18n/config";
import { I18nProvider } from "@/i18n/client";
import { getI18n } from "@/i18n/server";
import { PostHogProvider } from "@/lib/analytics/posthog-client";
import { publicEnv } from "@/lib/env";
import "../globals.css";

const display = Bodoni_Moda({
  variable: "--font-display",
  subsets: ["latin"],
  display: "swap",
});

const text = Figtree({
  variable: "--font-text",
  subsets: ["latin"],
  display: "swap",
});

export const viewport: Viewport = { themeColor: "#17503f" };

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return {
    metadataBase: new URL(publicEnv.appUrl),
    title: { default: t.common.siteTitle, template: "%s · Casa Paris" },
    description: t.common.siteDescription,
    openGraph: { siteName: "Casa Paris", type: "website" },
  };
}

export default async function RootLayout({
  children,
}: {
  children: ReactNode;
}) {
  const { locale, t } = await getI18n();

  return (
    <html
      lang={locale}
      className={`${display.variable} ${text.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <PostHogProvider>
          <I18nProvider locale={locale} messages={{ common: t.common }}>
            {children}
          </I18nProvider>
        </PostHogProvider>
      </body>
    </html>
  );
}
