import { describe, expect, it } from "vitest";

import { siteThemes } from "./themes";

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string): number {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

describe.each(siteThemes)("theme $key", (theme) => {
  it("keeps text readable everywhere it's used", () => {
    expect(contrast("#ffffff", theme.hero)).toBeGreaterThanOrEqual(4.5);
    expect(contrast("#ffffff", theme.accent)).toBeGreaterThanOrEqual(4.5);
    expect(contrast("#ffffff", theme.accentStrong)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(theme.heading, "#ffffff")).toBeGreaterThanOrEqual(4.5);
    expect(contrast(theme.heading, theme.tint)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(theme.accent, theme.tint)).toBeGreaterThanOrEqual(4.5);
    // Secondary text sits on tinted sections too.
    expect(contrast("#55645d", theme.tint)).toBeGreaterThanOrEqual(4.5);
  });
});
