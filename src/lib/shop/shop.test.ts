import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { products } from "@/db/schema";
import type { Db } from "@/db/seed/types";
import { createTestDb } from "@/test/db";

import { withQuantity } from "./bag";
import { getVariants, listProducts } from "./queries";

describe("bag", () => {
  it("adds, changes, caps and removes", () => {
    let lines = withQuantity([], "1", 1);
    lines = withQuantity(lines, "2", 99);
    expect(lines).toEqual([
      { variantId: "1", quantity: 1 },
      { variantId: "2", quantity: 20 },
    ]);
    expect(withQuantity(lines, "1", 0)).toEqual([{ variantId: "2", quantity: 20 }]);
    expect(withQuantity(lines, "1", 3)[0]).toEqual({ variantId: "1", quantity: 3 });
  });
});

describe("pricing the bag", () => {
  let db: Db;
  let close: () => Promise<void>;
  beforeAll(async () => {
    ({ db, close } = await createTestDb());
    const variant = (id: string, priceCents: number, available = true) => ({
      id,
      title: id,
      priceCents,
      available,
    });
    await db.insert(products).values([
      {
        shopifyProductId: "p1",
        handle: "lazo",
        title: "Pearl lazo",
        titleEs: "Lazo de perlas",
        priceCents: 5000,
        collections: ["bodas"],
        sponsorshipKeys: ["lazo"],
        variants: [variant("11", 5000), variant("12", 6000, false)],
      },
      {
        shopifyProductId: "p2",
        handle: "old",
        title: "Discontinued",
        priceCents: 100,
        active: false,
        variants: [variant("21", 100)],
      },
    ]);
  });
  afterAll(() => close());

  it("uses catalog prices, keeps order, and flags what can't be bought", async () => {
    const lines = await getVariants(
      ["21", "11", "12", "999"].map((variantId) => ({ variantId, quantity: 2 })),
      "es",
      db,
    );
    expect(lines.map((l) => [l.variantId, l.title, l.priceCents, l.available])).toEqual([
      ["21", "Discontinued", 100, false],
      ["11", "Lazo de perlas", 5000, true],
      ["12", "Lazo de perlas", 6000, false],
      ["999", "", 0, false],
    ]);
  });

  it("filters by collection and tradition, active only", async () => {
    expect(await listProducts("en", {}, db)).toHaveLength(1);
    expect(await listProducts("en", { collection: "bodas" }, db)).toHaveLength(1);
    expect(await listProducts("en", { collection: "xv" }, db)).toHaveLength(0);
    expect(await listProducts("en", { sponsorshipKeys: ["lazo", "x"] }, db)).toHaveLength(1);
  });
});
