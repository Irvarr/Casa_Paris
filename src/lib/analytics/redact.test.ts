import { describe, expect, it } from "vitest";

import { isPrivatePath, redactUrl, scrubEvent } from "./redact";

describe("redactUrl", () => {
  it.each([
    ["https://x.com/es/rsvp/abc123/thanks", "https://x.com/es/rsvp/[token]/thanks"],
    ["/registry/tok", "/registry/[token]"],
    ["/registry/tok/item-1", "/registry/[token]/[item]"],
    ["/es/registry/claim/secret", "/es/registry/claim/[token]"],
    ["/e/xv-sofia?g=secret", "/e/[slug]"],
    [
      "/dashboard/parties/3f0c1a52-1111-4222-8333-444455556666/guests",
      "/dashboard/parties/[id]/guests",
    ],
    ["/es/login/confirm?token=a&email=b", "/es/login/confirm"],
    ["/quizzes?utm_source=ig&email=a@b.c", "/quizzes?utm_source=ig"],
    ["/quizzes/quince-style", "/quizzes/quince-style"],
  ])("%s", (input, expected) => {
    expect(redactUrl(input)).toBe(expected);
  });
});

describe("isPrivatePath", () => {
  it("covers both languages and doesn't match lookalikes", () => {
    expect(isPrivatePath("/es/e/sofia")).toBe(true);
    expect(isPrivatePath("/registry/x")).toBe(true);
    expect(isPrivatePath("/")).toBe(false);
    expect(isPrivatePath("/es")).toBe(false);
    expect(isPrivatePath("/es/quizzes")).toBe(false);
    expect(isPrivatePath("/events")).toBe(false);
  });
});

describe("scrubEvent", () => {
  it("sends nothing PostHog collected by itself on private pages", () => {
    for (const event of ["$pageview", "$pageleave", "$autocapture", "$rageclick"]) {
      const properties = { title: "Los XV de Sofía" };
      expect(scrubEvent({ event, properties }, "/es/registry/tok")).toBeNull();
    }
    const leaving = { event: "$pageleave", properties: { $pathname: "/e/xv-sofia" } };
    expect(scrubEvent(leaving, "/shop")).toBeNull();
  });

  it("keeps our own events there, without the page title", () => {
    const event = { event: "gift_chosen", properties: { title: "Los XV de Sofía", n: 1 } };
    expect(scrubEvent(event, "/registry/tok")?.properties).toEqual({ n: 1 });
  });

  it("redacts addresses everywhere they can appear", () => {
    const event = {
      event: "$pageview",
      properties: { title: "Shop", $referrer: "https://x.com/rsvp/secret" },
      $set_once: { $initial_current_url: "https://x.com/e/xv-sofia?g=secret" },
    };
    expect(scrubEvent(event, "/shop")).toEqual({
      event: "$pageview",
      properties: { title: "Shop", $referrer: "https://x.com/rsvp/[token]" },
      $set_once: { $initial_current_url: "https://x.com/e/[slug]" },
    });
  });
});
