import { describe, expect, it } from "vitest";

import { clientAddress } from "./rate-limit";

describe("clientAddress", () => {
  it("trusts only the address our own host added", () => {
    const from = (value: string) =>
      clientAddress(new Headers({ "x-forwarded-for": value }));
    expect(from("203.0.113.7")).toBe("203.0.113.7");
    expect(from("1.2.3.4, 203.0.113.7")).toBe("203.0.113.7");
  });

  it("falls back when there's no proxy", () => {
    expect(clientAddress(new Headers({ "x-real-ip": "203.0.113.7" }))).toBe("203.0.113.7");
    expect(clientAddress(new Headers())).toBe("unknown");
  });
});
