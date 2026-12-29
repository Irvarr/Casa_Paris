import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";

import { proxy } from "./proxy";

const locationOf = (path: string) =>
  proxy(new NextRequest(`https://casa.test${path}`)).headers.get("location");

describe("proxy", () => {
  it("drops the English prefix, so each page has one address", () => {
    expect(locationOf("/en")).toBe("https://casa.test/");
    expect(locationOf("/en/guides?utm_source=x")).toBe(
      "https://casa.test/guides?utm_source=x",
    );
    expect(locationOf("/es/guides")).toBeNull();
  });

  it("never redirects to another site", () => {
    expect(locationOf("/en//evil.example")).toBe("https://casa.test/evil.example");
    expect(locationOf("/en///evil.example/x")).toBe("https://casa.test/evil.example/x");
  });
});
