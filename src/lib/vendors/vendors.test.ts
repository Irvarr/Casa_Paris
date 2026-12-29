import { eq } from "drizzle-orm";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { vendorInquiries, vendors } from "@/db/schema";
import type { Db } from "@/db/seed/types";
import { createTestDb } from "@/test/db";

import { createInquiry, createVendor, getVendor, listPlaces, listVendors } from "./queries";
import { instagramHandle, tidyCity, vendorApplicationSchema } from "./schema";

const form = {
  name: "Test Photo Studio",
  category: "photo",
  city: "san antonio",
  state: "TX",
  about: "Photos and video for quinceañeras across the city, in both languages.",
  website: "example.com",
  instagram: "https://instagram.com/test.studio/?hl=en",
  phone: "",
  languages: ["es"],
  eventTypes: ["quinceanera"],
  contactName: "Test Owner",
  contactEmail: "Owner@Example.com",
};

describe("vendorApplicationSchema", () => {
  it("tidies what people type", () => {
    expect(vendorApplicationSchema.parse(form)).toMatchObject({
      city: "San Antonio",
      website: "https://example.com/",
      instagram: "test.studio",
      phone: null,
    });
    expect(tidyCity("  LAS   CRUCES ")).toBe("Las Cruces");
    expect(tidyCity("McAllen")).toBe("McAllen");
    expect(instagramHandle("@name")).toBe("name");
  });

  it("refuses unsafe or empty answers", () => {
    const fails = (change: object) =>
      !vendorApplicationSchema.safeParse({ ...form, ...change }).success;
    expect(fails({ website: "javascript:alert(1)" })).toBe(true);
    expect(fails({ website: "https://user:pass@example.com" })).toBe(true);
    expect(fails({ instagram: "not a name" })).toBe(true);
    expect(fails({ category: "tarot" })).toBe(true);
    expect(fails({ languages: [] })).toBe(true);
    expect(fails({ about: "Photos" })).toBe(true);
  });
});

describe("directory", () => {
  let db: Db;
  let close: () => Promise<void>;
  beforeAll(async () => {
    ({ db, close } = await createTestDb());
  });
  afterAll(() => close());

  it("shows a vendor only after approval, without private contact details", async () => {
    const vendor = await createVendor(vendorApplicationSchema.parse(form), "es", db);
    const inquiry = {
      vendorId: vendor.id,
      name: "Test Parent",
      email: "parent@example.com",
      phone: null,
      eventType: "quinceanera" as const,
      eventDate: null,
      message: "Do you have October free?",
    };
    expect(vendor.cityKey).toBe("san-antonio-tx");
    expect(await listPlaces(db)).toEqual([]);
    expect(await getVendor(vendor.slug, "en", db)).toBeNull();
    expect(await createInquiry(inquiry, "en", db)).toBeNull();
    expect(await db.select().from(vendorInquiries)).toEqual([]);

    await db.update(vendors).set({ status: "approved" }).where(eq(vendors.id, vendor.id));
    expect(await listPlaces(db)).toMatchObject([
      { cityKey: "san-antonio-tx", category: "photo", count: 1 },
    ]);
    const shown = await getVendor(vendor.slug, "en", db);
    expect(JSON.stringify(shown).toLowerCase()).not.toContain("owner");

    const sent = await createInquiry(inquiry, "en", db);
    expect(sent?.vendor).toMatchObject({ email: "owner@example.com", locale: "es" });
  });

  it("puts featured vendors first and filters by category", async () => {
    const cake = await createVendor(
      vendorApplicationSchema.parse({ ...form, name: "Zeta Cakes", category: "cake" }),
      "en",
      db,
    );
    await db
      .update(vendors)
      .set({ status: "approved", featured: true, aboutEs: "Pasteles" })
      .where(eq(vendors.id, cake.id));
    const all = await listVendors("es", { cityKey: "san-antonio-tx" }, db);
    expect(all.map((row) => row.name)).toEqual(["Zeta Cakes", "Test Photo Studio"]);
    expect(all[0].about).toBe("Pasteles");
    expect(await listVendors("en", { category: "photo" }, db)).toHaveLength(1);
  });
});
