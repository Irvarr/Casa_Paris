import type { MetadataRoute } from "next";

import { absoluteUrl } from "@/lib/env";

/**
 * AI crawlers are welcome on public pages: being quoted in an AI answer is a
 * goal. They're kept off guest pages by name because many ignore `noindex`.
 *
 * Search engines aren't blocked from guest pages here. They have to be able to
 * read those to see `noindex`, and WhatsApp has to read them to show a preview.
 */
const aiCrawlers = [
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "ClaudeBot",
  "Claude-User",
  "Claude-SearchBot",
  "PerplexityBot",
  "Perplexity-User",
  "Google-Extended",
  "Applebot-Extended",
  "Amazonbot",
  "CCBot",
  "meta-externalagent",
];

const privateEverywhere = ["/dashboard", "/admin", "/login/confirm", "/api/"];
const guestPages = ["/rsvp/", "/registry/", "/e/", "/r/"];
const inBothLanguages = (paths: string[]) =>
  paths.flatMap((path) => [path, `/es${path}`]);

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/api/og/"],
        disallow: inBothLanguages(privateEverywhere),
      },
      {
        userAgent: aiCrawlers,
        allow: ["/", "/api/og/"],
        disallow: inBothLanguages([...privateEverywhere, ...guestPages]),
      },
    ],
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}
