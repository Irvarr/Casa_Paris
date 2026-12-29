import { describe, expect, it } from "vitest";

import { isPrivatePath, redactUrl } from "./redact";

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
    ["/auth/verify?token=a&email=b", "/auth/verify"],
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
