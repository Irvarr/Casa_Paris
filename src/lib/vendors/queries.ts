import "server-only";
import { and, asc, count, desc, eq, max } from "drizzle-orm";

import { getDb, isDatabaseConfigured } from "@/db";
import { vendorInquiries, vendors } from "@/db/schema";
import type { Db } from "@/db/seed/types";
import type { Locale } from "@/i18n/config";
import { slugify, slugWithSuffix } from "@/lib/tokens";

import type { Inquiry, VendorApplication } from "./schema";

export type Vendor = typeof vendors.$inferSelect;
/** What a public page may show. Contact details are left out on purpose. */
export type PublicVendor = Omit<Vendor, "contactName" | "contactEmail" | "aboutEs" | "status">;

const publicColumns = {
  id: vendors.id,
  slug: vendors.slug,
  featured: vendors.featured,
  name: vendors.name,
  category: vendors.category,
  city: vendors.city,
  state: vendors.state,
  cityKey: vendors.cityKey,
  about: vendors.about,
  aboutEs: vendors.aboutEs,
  website: vendors.website,
  instagram: vendors.instagram,
  phone: vendors.phone,
  languages: vendors.languages,
  eventTypes: vendors.eventTypes,
  locale: vendors.locale,
  createdAt: vendors.createdAt,
  updatedAt: vendors.updatedAt,
  approvedAt: vendors.approvedAt,
};

const approved = eq(vendors.status, "approved");

export async function createVendor(
  input: VendorApplication,
  locale: Locale,
  db: Db = getDb(),
): Promise<Vendor> {
  const [row] = await db
    .insert(vendors)
    .values({
      ...input,
      contactEmail: input.contactEmail.toLowerCase(),
      cityKey: `${slugify(input.city)}-${input.state.toLowerCase()}`,
      slug: slugWithSuffix(`${input.name} ${input.city}`),
      locale,
    })
    .returning();
  return row;
}

export async function listVendors(
  locale: Locale,
  filter: { cityKey?: string; category?: string } = {},
  db: Db = getDb(),
): Promise<PublicVendor[]> {
  const rows = await db
    .select(publicColumns)
    .from(vendors)
    .where(
      and(
        approved,
        filter.cityKey ? eq(vendors.cityKey, filter.cityKey) : undefined,
        filter.category ? eq(vendors.category, filter.category) : undefined,
      ),
    )
    .orderBy(desc(vendors.featured), asc(vendors.name));
  return rows.map((row) => localized(row, locale));
}

export async function getVendor(
  slug: string,
  locale: Locale,
  db: Db = getDb(),
): Promise<PublicVendor | null> {
  const [row] = await db
    .select(publicColumns)
    .from(vendors)
    .where(and(approved, eq(vendors.slug, slug)));
  return row ? localized(row, locale) : null;
}

function localized(
  { aboutEs, ...row }: PublicVendor & { aboutEs: string | null },
  locale: Locale,
): PublicVendor {
  return { ...row, about: (locale === "es" && aboutEs) || row.about };
}

export interface VendorPlace {
  cityKey: string;
  city: string;
  state: string;
  category: string;
  count: number;
  updatedAt: Date;
}

/** Every city and category pair that has someone in it. */
export async function listPlaces(db?: Db): Promise<VendorPlace[]> {
  if (!db && !isDatabaseConfigured()) return [];
  const rows = await (db ?? getDb())
    .select({
      cityKey: vendors.cityKey,
      city: max(vendors.city),
      state: max(vendors.state),
      category: vendors.category,
      count: count(),
      updatedAt: max(vendors.updatedAt),
    })
    .from(vendors)
    .where(approved)
    .groupBy(vendors.cityKey, vendors.category)
    .orderBy(asc(vendors.cityKey), asc(vendors.category));
  return rows.map((row) => ({
    ...row,
    city: row.city ?? "",
    state: row.state ?? "",
    updatedAt: row.updatedAt ?? new Date(0),
  }));
}

export const hasVendors = async () => (await listPlaces()).length > 0;

/** A list this short isn't worth a search result of its own yet. */
export const MIN_INDEXED_LISTINGS = 3;

/** Saves the inquiry and returns where to send it. Null if they aren't listed. */
export async function createInquiry(
  { vendorId, ...input }: Inquiry,
  locale: Locale,
  db: Db = getDb(),
) {
  const [vendor] = await db
    .select({
      name: vendors.name,
      email: vendors.contactEmail,
      contactName: vendors.contactName,
      locale: vendors.locale,
    })
    .from(vendors)
    .where(and(approved, eq(vendors.id, vendorId)));
  if (!vendor) return null;
  const [row] = await db
    .insert(vendorInquiries)
    .values({ ...input, vendorId, locale })
    .returning({ id: vendorInquiries.id });
  return { id: row.id, vendor };
}

export async function markInquirySent(id: string, db: Db = getDb()): Promise<void> {
  await db
    .update(vendorInquiries)
    .set({ sentAt: new Date() })
    .where(eq(vendorInquiries.id, id));
}
