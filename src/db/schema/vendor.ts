import {
  boolean,
  date,
  index,
  jsonb,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

import { eventTypeEnum, localeEnum, vendorStatusEnum } from "./enums";

/** Vendors apply, someone approves them, and only then do they appear. */
export const vendors = pgTable(
  "vendors",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    slug: text("slug").notNull().unique(),
    status: vendorStatusEnum("status").notNull().default("pending"),
    /** Paid placement. Always labelled on the page. */
    featured: boolean("featured").notNull().default(false),
    name: text("name").notNull(),
    /** A key from `src/lib/vendors/categories.ts`. */
    category: text("category").notNull(),
    city: text("city").notNull(),
    state: text("state").notNull(),
    /** "houston-tx", the city's page address. */
    cityKey: text("city_key").notNull(),
    about: text("about").notNull(),
    aboutEs: text("about_es"),
    website: text("website"),
    instagram: text("instagram"),
    /** Public phone number, if they gave one. */
    phone: text("phone"),
    languages: jsonb("languages").$type<string[]>().notNull(),
    eventTypes: jsonb("event_types").$type<string[]>().notNull(),
    /** Private: who applied and where inquiries go. */
    contactName: text("contact_name").notNull(),
    contactEmail: text("contact_email").notNull(),
    locale: localeEnum("locale").notNull().default("en"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
    approvedAt: timestamp("approved_at", { withTimezone: true }),
  },
  (t) => [
    index("vendors_listing_idx").on(t.status, t.cityKey, t.category),
  ],
);

/** What families sent to a vendor. Also shows what a listing is worth. */
export const vendorInquiries = pgTable(
  "vendor_inquiries",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    vendorId: uuid("vendor_id")
      .notNull()
      .references(() => vendors.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    email: text("email").notNull(),
    phone: text("phone"),
    eventType: eventTypeEnum("event_type").notNull(),
    eventDate: date("event_date"),
    message: text("message").notNull(),
    locale: localeEnum("locale").notNull().default("en"),
    /** Null means the email never went out. */
    sentAt: timestamp("sent_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("vendor_inquiries_vendor_id_idx").on(t.vendorId, t.createdAt)],
);
