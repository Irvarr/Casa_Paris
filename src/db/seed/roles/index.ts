import { roleCatalog, sponsorshipCategories } from "@/db/schema";
import type { Seeder } from "../types";

type EventType = "wedding" | "quinceanera";
type RoleCategory = "honor" | "attendant" | "sponsor" | "officiant" | "other";

interface RoleRow {
  eventType: EventType;
  key: string;
  label: string;
  category: RoleCategory;
  supportsSponsorship?: boolean;
  allowsMultiple?: boolean;
  sortOrder: number;
}

const roles: RoleRow[] = [
  // --- Wedding ---------------------------------------------------------
  {
    eventType: "wedding",
    key: "maid_of_honor",
    label: "Maid of honor",
    category: "honor",
    allowsMultiple: false,
    sortOrder: 10,
  },
  {
    eventType: "wedding",
    key: "matron_of_honor",
    label: "Matron of honor",
    category: "honor",
    allowsMultiple: false,
    sortOrder: 20,
  },
  {
    eventType: "wedding",
    key: "best_man",
    label: "Best man",
    category: "honor",
    allowsMultiple: false,
    sortOrder: 30,
  },
  {
    eventType: "wedding",
    key: "bridesmaid",
    label: "Bridesmaid",
    category: "attendant",
    sortOrder: 40,
  },
  {
    eventType: "wedding",
    key: "groomsman",
    label: "Groomsman",
    category: "attendant",
    sortOrder: 50,
  },
  {
    eventType: "wedding",
    key: "usher",
    label: "Usher",
    category: "attendant",
    sortOrder: 60,
  },
  {
    eventType: "wedding",
    key: "flower_girl",
    label: "Flower girl",
    category: "attendant",
    sortOrder: 70,
  },
  {
    eventType: "wedding",
    key: "ring_bearer",
    label: "Ring bearer",
    category: "attendant",
    sortOrder: 80,
  },
  {
    eventType: "wedding",
    key: "officiant",
    label: "Officiant",
    category: "officiant",
    allowsMultiple: false,
    sortOrder: 90,
  },
  {
    eventType: "wedding",
    key: "padrino",
    label: "Padrino / madrina",
    category: "sponsor",
    supportsSponsorship: true,
    sortOrder: 100,
  },
  {
    eventType: "wedding",
    key: "custom",
    label: "Other",
    category: "other",
    sortOrder: 999,
  },

  // --- Quinceañera -----------------------------------------------------
  {
    eventType: "quinceanera",
    key: "chambelan_de_honor",
    label: "Chambelán de honor",
    category: "honor",
    allowsMultiple: false,
    sortOrder: 10,
  },
  {
    eventType: "quinceanera",
    key: "dama_de_honor",
    label: "Dama de honor",
    category: "honor",
    allowsMultiple: false,
    sortOrder: 20,
  },
  {
    eventType: "quinceanera",
    key: "chambelan",
    label: "Chambelán",
    category: "attendant",
    sortOrder: 30,
  },
  {
    eventType: "quinceanera",
    key: "dama",
    label: "Dama",
    category: "attendant",
    sortOrder: 40,
  },
  /**
   * One padrino role qualified by a sponsorship category, rather than a
   * separate role per category. Adding "shoes" is a sponsorship row, not a
   * role row — and not a schema change.
   */
  {
    eventType: "quinceanera",
    key: "padrino",
    label: "Padrino / madrina",
    category: "sponsor",
    supportsSponsorship: true,
    sortOrder: 50,
  },
  {
    eventType: "quinceanera",
    key: "officiant",
    label: "Officiant",
    category: "officiant",
    allowsMultiple: false,
    sortOrder: 60,
  },
  {
    eventType: "quinceanera",
    key: "custom",
    label: "Other",
    category: "other",
    sortOrder: 999,
  },
];

interface SponsorshipRow {
  eventType: EventType;
  key: string;
  label: string;
  sortOrder: number;
}

const sponsorships: SponsorshipRow[] = [
  // Quinceañera sponsorships, roughly in the order they get assigned.
  { eventType: "quinceanera", key: "vestido", label: "Dress", sortOrder: 10 },
  { eventType: "quinceanera", key: "tiara", label: "Tiara / corona", sortOrder: 20 },
  {
    eventType: "quinceanera",
    key: "ultima_muneca",
    label: "Last doll (última muñeca)",
    sortOrder: 30,
  },
  {
    eventType: "quinceanera",
    key: "zapatos",
    label: "Shoes (zapatillas)",
    sortOrder: 40,
  },
  { eventType: "quinceanera", key: "cojines", label: "Cushions", sortOrder: 50 },
  { eventType: "quinceanera", key: "medalla", label: "Medal", sortOrder: 60 },
  { eventType: "quinceanera", key: "anillo", label: "Ring", sortOrder: 70 },
  { eventType: "quinceanera", key: "biblia", label: "Bible / rosary", sortOrder: 80 },
  { eventType: "quinceanera", key: "ramo", label: "Bouquet", sortOrder: 90 },
  { eventType: "quinceanera", key: "pastel", label: "Cake", sortOrder: 100 },
  { eventType: "quinceanera", key: "flores", label: "Flowers", sortOrder: 110 },
  { eventType: "quinceanera", key: "salon", label: "Venue", sortOrder: 120 },
  { eventType: "quinceanera", key: "musica", label: "Music / DJ", sortOrder: 130 },
  {
    eventType: "quinceanera",
    key: "fotografia",
    label: "Photography / video",
    sortOrder: 140,
  },
  {
    eventType: "quinceanera",
    key: "invitaciones",
    label: "Invitations",
    sortOrder: 150,
  },
  {
    eventType: "quinceanera",
    key: "limosina",
    label: "Limo / transport",
    sortOrder: 160,
  },

  // Weddings use padrinos too, with a shorter conventional list.
  { eventType: "wedding", key: "lazo", label: "Lazo", sortOrder: 10 },
  { eventType: "wedding", key: "arras", label: "Arras", sortOrder: 20 },
  { eventType: "wedding", key: "cojines", label: "Cushions", sortOrder: 30 },
  { eventType: "wedding", key: "biblia", label: "Bible / rosary", sortOrder: 40 },
  { eventType: "wedding", key: "pastel", label: "Cake", sortOrder: 50 },
  { eventType: "wedding", key: "flores", label: "Flowers", sortOrder: 60 },
  { eventType: "wedding", key: "musica", label: "Music / DJ", sortOrder: 70 },
  {
    eventType: "wedding",
    key: "fotografia",
    label: "Photography / video",
    sortOrder: 80,
  },
];

/**
 * Reference data for court roles. Idempotent via upsert on the natural key,
 * so re-running picks up label and ordering changes without duplicating rows.
 */
export const roleSeeder: Seeder = {
  name: "role catalog",
  async run(db) {
    for (const role of roles) {
      await db
        .insert(roleCatalog)
        .values({
          eventType: role.eventType,
          key: role.key,
          label: role.label,
          category: role.category,
          supportsSponsorship: role.supportsSponsorship ?? false,
          allowsMultiple: role.allowsMultiple ?? true,
          sortOrder: role.sortOrder,
        })
        .onConflictDoUpdate({
          target: [roleCatalog.eventType, roleCatalog.key],
          set: {
            label: role.label,
            category: role.category,
            supportsSponsorship: role.supportsSponsorship ?? false,
            allowsMultiple: role.allowsMultiple ?? true,
            sortOrder: role.sortOrder,
          },
        });
    }

    for (const sponsorship of sponsorships) {
      await db
        .insert(sponsorshipCategories)
        .values(sponsorship)
        .onConflictDoUpdate({
          target: [
            sponsorshipCategories.eventType,
            sponsorshipCategories.key,
          ],
          set: {
            label: sponsorship.label,
            sortOrder: sponsorship.sortOrder,
          },
        });
    }
  },
};
