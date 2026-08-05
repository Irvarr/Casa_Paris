import type { Metadata } from "next";
import { Lato, Playfair_Display } from "next/font/google";

import { PostHogProvider } from "@/lib/analytics/posthog-client";
import { publicEnv } from "@/lib/env";
import "./globals.css";

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  weight: ["600", "700"],
  display: "swap",
});

const lato = Lato({
  variable: "--font-lato",
  subsets: ["latin"],
  weight: ["400", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(publicEnv.appUrl),
  title: {
    default: "Casa Paris",
    template: "%s · Casa Paris",
  },
  description:
    "Wedding and quinceañera style quizzes, court planning, RSVP tracking, and checklists from Casa Paris.",
  openGraph: {
    siteName: "Casa Paris",
    type: "website",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${playfair.variable} ${lato.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-brand-bg text-brand-text">
        <PostHogProvider>{children}</PostHogProvider>
      </body>
    </html>
  );
}
