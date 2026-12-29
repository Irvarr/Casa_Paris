/**
 * Event website palettes. Each overrides the brand tokens for one page, so
 * every component re-colors itself. `themes.test.ts` holds them to WCAG AA.
 */
export interface SiteTheme {
  key: string;
  /** Hero background; hero text is always white. */
  hero: string;
  /** Buttons and links on white. */
  accent: string;
  accentStrong: string;
  /** Headings on white. */
  heading: string;
  /** Tinted section background. */
  tint: string;
  /** Decoration only. */
  spark: string;
}

export const siteThemes = [
  { key: "rosa", hero: "#a3114d", accent: "#b81458", accentStrong: "#930c44", heading: "#7d0b3a", tint: "#fdeaf1", spark: "#f2a516" },
  { key: "agave", hero: "#17503f", accent: "#17503f", accentStrong: "#0d3a2d", heading: "#17503f", tint: "#eaf3ee", spark: "#f2a516" },
  { key: "talavera", hero: "#173f8a", accent: "#1c4da8", accentStrong: "#143a80", heading: "#173f8a", tint: "#e9effb", spark: "#f4c542" },
  { key: "jacaranda", hero: "#5a2d82", accent: "#6b3a99", accentStrong: "#4d2473", heading: "#5a2d82", tint: "#f2ebf9", spark: "#f7b7d2" },
  { key: "cielo", hero: "#0f5c70", accent: "#10677d", accentStrong: "#0b4c5d", heading: "#0f5c70", tint: "#e6f4f7", spark: "#ffd9a0" },
  { key: "noche", hero: "#1f2030", accent: "#8a5a00", accentStrong: "#6d4700", heading: "#1f2030", tint: "#f3f1ea", spark: "#e0b04b" },
] as const satisfies readonly SiteTheme[];

export type SiteThemeKey = (typeof siteThemes)[number]["key"];

export function getSiteTheme(key: string): SiteTheme {
  return siteThemes.find((theme) => theme.key === key) ?? siteThemes[0];
}

export function themeStyle(theme: SiteTheme): React.CSSProperties {
  return {
    "--brand-primary": theme.heading,
    "--brand-primary-strong": theme.accentStrong,
    "--brand-accent": theme.accent,
    "--brand-accent-strong": theme.accentStrong,
    "--brand-secondary": theme.tint,
    "--brand-surface": theme.tint,
    "--brand-marigold": theme.spark,
    "--site-hero": theme.hero,
  } as React.CSSProperties;
}
