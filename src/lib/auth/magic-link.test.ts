import { describe, expect, it } from "vitest";

import { allowsOnScreenLinks } from "./magic-link";

describe("allowsOnScreenLinks", () => {
  it("is for a site running on this machine", () => {
    expect(allowsOnScreenLinks({ NODE_ENV: "development" })).toBe(true);
    expect(
      allowsOnScreenLinks({
        NODE_ENV: "production",
        NEXT_PUBLIC_APP_URL: "http://localhost:3000",
      }),
    ).toBe(true);
  });

  it("refuses on a live site, even one that's missing its settings", () => {
    expect(allowsOnScreenLinks({ NODE_ENV: "production" })).toBe(false);
    expect(
      allowsOnScreenLinks({ NODE_ENV: "production", NEXT_PUBLIC_APP_URL: "https://casa.test" }),
    ).toBe(false);
    expect(
      allowsOnScreenLinks({
        NODE_ENV: "production",
        VERCEL: "1",
        NEXT_PUBLIC_APP_URL: "http://localhost:3000",
      }),
    ).toBe(false);
  });
});
