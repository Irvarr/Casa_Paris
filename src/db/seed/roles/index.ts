import { roleCatalog, sponsorshipCategories } from "@/db/schema";
import { sponsorships } from "@/lib/planning/sponsorships";
import type { Seeder } from "../types";

type EventType = "wedding" | "quinceanera";
type RoleCategory = "honor" | "attendant" | "sponsor" | "officiant" | "other";

interface RoleRow {
  eventType: EventType;
  key: string;
  label: string;
  labelEs: string;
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
    labelEs: "Dama de honor principal",
    category: "honor",
    allowsMultiple: false,
    sortOrder: 10,
  },
  {
    eventType: "wedding",
    key: "matron_of_honor",
    label: "Matron of honor",
    labelEs: "Madrina de honor",
    category: "honor",
    allowsMultiple: false,
    sortOrder: 20,
  },
  {
    eventType: "wedding",
    key: "best_man",
    label: "Best man",
    labelEs: "Padrino de honor",
    category: "honor",
    allowsMultiple: false,
    sortOrder: 30,
  },
  {
    eventType: "wedding",
    key: "bridesmaid",
    label: "Bridesmaid",
    labelEs: "Dama de honor",
    category: "attendant",
    sortOrder: 40,
  },
  {
    eventType: "wedding",
    key: "groomsman",
    label: "Groomsman",
    labelEs: "Caballero de honor",
    category: "attendant",
    sortOrder: 50,
  },
  {
    eventType: "wedding",
    key: "usher",
    label: "Usher",
    labelEs: "Acomodador",
    category: "attendant",
    sortOrder: 60,
  },
  {
    eventType: "wedding",
    key: "flower_girl",
    label: "Flower girl",
    labelEs: "Niña de las flores",
    category: "attendant",
    sortOrder: 70,
  },
  {
    eventType: "wedding",
    key: "ring_bearer",
    label: "Ring bearer",
    labelEs: "Pajecito de los anillos",
    category: "attendant",
    sortOrder: 80,
  },
  {
    eventType: "wedding",
    key: "officiant",
    label: "Officiant",
    labelEs: "Quien oficia",
    category: "officiant",
    allowsMultiple: false,
    sortOrder: 90,
  },
  {
    eventType: "wedding",
    key: "padrino",
    label: "Padrino / madrina",
    labelEs: "Padrino o madrina",
    category: "sponsor",
    supportsSponsorship: true,
    sortOrder: 100,
  },
  {
    eventType: "wedding",
    key: "custom",
    label: "Other",
    labelEs: "Otro",
    category: "other",
    sortOrder: 999,
  },

  // --- Quinceañera -----------------------------------------------------
  {
    eventType: "quinceanera",
    key: "chambelan_de_honor",
    label: "Chambelán de honor",
    labelEs: "Chambelán de honor",
    category: "honor",
    allowsMultiple: false,
    sortOrder: 10,
  },
  {
    eventType: "quinceanera",
    key: "dama_de_honor",
    label: "Dama de honor",
    labelEs: "Dama de honor",
    category: "honor",
    allowsMultiple: false,
    sortOrder: 20,
  },
  {
    eventType: "quinceanera",
    key: "chambelan",
    label: "Chambelán",
    labelEs: "Chambelán",
    category: "attendant",
    sortOrder: 30,
  },
  {
    eventType: "quinceanera",
    key: "dama",
    label: "Dama",
    labelEs: "Dama",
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
    labelEs: "Padrino o madrina",
    category: "sponsor",
    supportsSponsorship: true,
    sortOrder: 50,
  },
  {
    eventType: "quinceanera",
    key: "officiant",
    label: "Officiant",
    labelEs: "Quien oficia",
    category: "officiant",
    allowsMultiple: false,
    sortOrder: 60,
  },
  {
    eventType: "quinceanera",
    key: "custom",
    label: "Other",
    labelEs: "Otro",
    category: "other",
    sortOrder: 999,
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
          labelEs: role.labelEs,
          category: role.category,
          supportsSponsorship: role.supportsSponsorship ?? false,
          allowsMultiple: role.allowsMultiple ?? true,
          sortOrder: role.sortOrder,
        })
        .onConflictDoUpdate({
          target: [roleCatalog.eventType, roleCatalog.key],
          set: {
            label: role.label,
            labelEs: role.labelEs,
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
        .values({
          eventType: sponsorship.eventType,
          key: sponsorship.key,
          label: sponsorship.label,
          labelEs: sponsorship.labelEs,
          sortOrder: sponsorship.sortOrder,
        })
        .onConflictDoUpdate({
          target: [
            sponsorshipCategories.eventType,
            sponsorshipCategories.key,
          ],
          set: {
            label: sponsorship.label,
            labelEs: sponsorship.labelEs,
            sortOrder: sponsorship.sortOrder,
          },
        });
    }
  },
};
