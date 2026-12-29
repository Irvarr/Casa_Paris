import { z } from "zod";

import type { Locale } from "@/i18n/config";

const line = (max: number) => z.string().trim().max(max).default("");

export const siteContentSchema = z.object({
  welcome: line(300),
  story: line(3000),
  schedule: z
    .array(
      z.object({
        title: line(120),
        time: z
          .string()
          .regex(/^(\d{2}:\d{2})?$/)
          .default(""),
        place: line(160),
        address: line(240),
        notes: line(400),
      }),
    )
    .max(12)
    .default([]),
  dressCode: line(500),
  faq: z
    .array(z.object({ question: line(200), answer: line(800) }))
    .max(15)
    .default([]),
  showCountdown: z.boolean().default(true),
  showRegistry: z.boolean().default(true),
  /** Off by default: courts are mostly minors, and this lists their names. */
  showCourt: z.boolean().default(false),
});

export type SiteContent = z.infer<typeof siteContentSchema>;

/** Tolerates anything stored earlier, so a schema change can't break a live site. */
export function parseSiteContent(value: unknown): SiteContent {
  const parsed = siteContentSchema.safeParse(value ?? {});
  return parsed.success ? parsed.data : siteContentSchema.parse({});
}

const starters: Record<Locale, Record<"quinceanera" | "wedding", string[]>> = {
  en: {
    quinceanera: ["Mass", "Reception", "The vals"],
    wedding: ["Ceremony", "Reception"],
  },
  es: {
    quinceanera: ["Misa de acción de gracias", "Recepción", "El vals"],
    wedding: ["Ceremonia", "Recepción"],
  },
};

/** What a new site opens with: the usual moments, ready to fill in. */
export function starterContent(
  eventType: "quinceanera" | "wedding",
  locale: Locale,
): SiteContent {
  return siteContentSchema.parse({
    schedule: starters[locale][eventType].map((title) => ({ title })),
  });
}
