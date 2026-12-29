import type { Locale } from "@/i18n/config";

type EventType = "quinceanera" | "wedding";

interface Category {
  key: string;
  label: Record<Locale, string>;
  /**
   * Percent of the total to start from. These are planning defaults to adjust,
   * not survey data, and pages that show them must say so.
   */
  share: number;
  /** Padrino roles that usually pay toward this. */
  sponsorships: string[];
}

export const budgetCategories: Record<EventType, Category[]> = {
  quinceanera: [
    { key: "venue", label: { en: "Venue and food", es: "Salón y comida" }, share: 40, sponsorships: ["salon"] },
    { key: "dress", label: { en: "Dress, tiara and shoes", es: "Vestido, tiara y zapatillas" }, share: 11, sponsorships: ["vestido", "tiara", "zapatos"] },
    { key: "music", label: { en: "Music: DJ, mariachi or banda", es: "Música: DJ, mariachi o banda" }, share: 10, sponsorships: ["musica"] },
    { key: "photo", label: { en: "Photo and video", es: "Foto y video" }, share: 10, sponsorships: ["fotografia"] },
    { key: "decor", label: { en: "Flowers and decorations", es: "Flores y decoración" }, share: 8, sponsorships: ["flores"] },
    { key: "court", label: { en: "Court attire and choreography", es: "Ropa de la corte y coreografía" }, share: 5, sponsorships: [] },
    { key: "cake", label: { en: "Cake and desserts", es: "Pastel y postres" }, share: 4, sponsorships: ["pastel"] },
    { key: "ceremony", label: { en: "Mass and ceremonial items", es: "Misa y artículos de la ceremonia" }, share: 3, sponsorships: ["ultima_muneca", "biblia", "cojines", "medalla", "anillo", "ramo"] },
    { key: "transport", label: { en: "Limo or transport", es: "Limosina o transporte" }, share: 3, sponsorships: ["limosina"] },
    { key: "invitations", label: { en: "Invitations and favors", es: "Invitaciones y recuerdos" }, share: 2, sponsorships: ["invitaciones", "recuerdos"] },
    { key: "beauty", label: { en: "Hair and makeup", es: "Peinado y maquillaje" }, share: 2, sponsorships: [] },
    { key: "extra", label: { en: "Something unexpected", es: "Imprevistos" }, share: 2, sponsorships: [] },
  ],
  wedding: [
    { key: "venue", label: { en: "Venue and food", es: "Salón y comida" }, share: 45, sponsorships: [] },
    { key: "photo", label: { en: "Photo and video", es: "Foto y video" }, share: 11, sponsorships: ["fotografia"] },
    { key: "attire", label: { en: "Dress, suits and accessories", es: "Vestido, trajes y accesorios" }, share: 9, sponsorships: [] },
    { key: "decor", label: { en: "Flowers and decorations", es: "Flores y decoración" }, share: 9, sponsorships: ["flores", "ramo"] },
    { key: "music", label: { en: "Music: DJ or band", es: "Música: DJ o banda" }, share: 8, sponsorships: ["musica"] },
    { key: "rings", label: { en: "Rings", es: "Anillos" }, share: 3, sponsorships: ["anillos"] },
    { key: "cake", label: { en: "Cake and desserts", es: "Pastel y postres" }, share: 3, sponsorships: ["pastel"] },
    { key: "ceremony", label: { en: "Ceremony: officiant, lazo and arras", es: "Ceremonia: oficiante, lazo y arras" }, share: 2, sponsorships: ["lazo", "arras", "cojines", "biblia"] },
    { key: "transport", label: { en: "Transport", es: "Transporte" }, share: 2, sponsorships: [] },
    { key: "invitations", label: { en: "Invitations and favors", es: "Invitaciones y recuerdos" }, share: 2, sponsorships: ["recuerdos"] },
    { key: "beauty", label: { en: "Hair and makeup", es: "Peinado y maquillaje" }, share: 2, sponsorships: [] },
    { key: "extra", label: { en: "Something unexpected", es: "Imprevistos" }, share: 4, sponsorships: [] },
  ],
};

/** Splits a total by the starting shares, to the nearest $10, losing nothing. */
export function splitBudget(
  eventType: EventType,
  totalCents: number,
): { key: string; cents: number }[] {
  const categories = budgetCategories[eventType];
  const parts = categories.map((category) => ({
    key: category.key,
    cents: Math.floor((totalCents * category.share) / 100 / 1000) * 1000,
  }));
  const spare = totalCents - parts.reduce((sum, part) => sum + part.cents, 0);
  // The rounding leftover belongs with "something unexpected".
  parts[parts.length - 1].cents += spare;
  return parts;
}
