import { z } from "zod";

import { usStates, vendorCategoryKeys } from "./categories";

const trimmed = (max: number) => z.string().trim().max(max);
const optional = (max: number) =>
  trimmed(max).transform((value) => value || null).nullable().default(null);

/** "SAN ANTONIO" and "san antonio" both become "San Antonio". */
export function tidyCity(value: string): string {
  const clean = value.replace(/\s+/g, " ").trim();
  if (clean !== clean.toUpperCase() && clean !== clean.toLowerCase()) return clean;
  return clean
    .toLowerCase()
    .replace(/(^|[\s'-])\p{L}/gu, (letter) => letter.toUpperCase());
}

/** Accepts "@name", "name" or a profile link, and keeps only the handle. */
export function instagramHandle(value: string): string | null {
  const handle = value
    .trim()
    .replace(/^(https?:\/\/)?(www\.)?instagram\.com\//i, "")
    .replace(/^@/, "")
    .replace(/[/?].*$/, "");
  return /^[A-Za-z0-9._]{1,30}$/.test(handle) ? handle : null;
}

function websiteUrl(value: string): string | null {
  const withScheme = /^https?:\/\//i.test(value) ? value : `https://${value}`;
  const url = URL.canParse(withScheme) ? new URL(withScheme) : null;
  return url && url.hostname.includes(".") && !url.username ? url.href : null;
}

export const vendorApplicationSchema = z.object({
  name: trimmed(80).min(2, "nameRequired"),
  category: z.enum(vendorCategoryKeys, "vendorCategoryRequired"),
  city: trimmed(60).min(2, "cityRequired").transform(tidyCity),
  state: z.enum(usStates, "stateRequired"),
  about: trimmed(900).min(40, "aboutShort"),
  website: trimmed(300)
    .refine((value) => !value || websiteUrl(value), "websiteInvalid")
    .transform((value) => (value ? websiteUrl(value) : null)),
  instagram: trimmed(120)
    .refine((value) => !value || instagramHandle(value), "instagramInvalid")
    .transform((value) => (value ? instagramHandle(value) : null)),
  phone: optional(30),
  languages: z.array(z.enum(["en", "es"])).min(1, "languageRequired"),
  eventTypes: z.array(z.enum(["quinceanera", "wedding"])).min(1, "eventTypeRequired"),
  contactName: trimmed(80).min(2, "nameRequired"),
  contactEmail: z.email("emailInvalid").max(320),
});

export type VendorApplication = z.infer<typeof vendorApplicationSchema>;

export const inquirySchema = z.object({
  vendorId: z.uuid(),
  name: trimmed(80).min(1, "nameRequired"),
  email: z.email("emailInvalid").max(320),
  phone: optional(30),
  eventType: z.enum(["quinceanera", "wedding"]),
  eventDate: z.union([z.literal("").transform(() => null), z.iso.date("dateInvalid")]),
  message: trimmed(1500).min(10, "messageShort"),
});

export type Inquiry = z.infer<typeof inquirySchema>;
