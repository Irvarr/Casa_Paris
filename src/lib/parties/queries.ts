import "server-only";
import { and, asc, eq, isNull, sql } from "drizzle-orm";

import { getDb } from "@/db";
import {
  courtMembers,
  parties,
  roleCatalog,
  sponsorshipCategories,
} from "@/db/schema";
import type { Db } from "@/db/seed/types";
import type { Locale } from "@/i18n/config";
import { isUuid } from "@/lib/ids";

export type EventType = "wedding" | "quinceanera";

export interface PartySummary {
  id: string;
  name: string;
  slug: string;
  eventType: EventType;
  eventDate: string | null;
  courtCount: number;
}

export interface Party {
  id: string;
  ownerUserId: string;
  name: string;
  slug: string;
  inviteToken: string;
  eventType: EventType;
  eventDate: string | null;
  eventLocation: string | null;
  notes: string | null;
  locale: Locale;
  budgetCents: number | null;
}

export interface CourtMember {
  id: string;
  fullName: string;
  email: string | null;
  phone: string | null;
  roleKey: string;
  customRoleLabel: string | null;
  sponsorshipCategoryKey: string | null;
  notes: string | null;
  sortOrder: number;
}

export interface RoleOption {
  key: string;
  label: string;
  category: string;
  supportsSponsorship: boolean;
  allowsMultiple: boolean;
}

export interface SponsorshipOption {
  key: string;
  label: string;
}

export async function listParties(
  ownerUserId: string,
  injected?: Db,
): Promise<PartySummary[]> {
  const db = injected ?? getDb();

  return db
    .select({
      id: parties.id,
      name: parties.name,
      slug: parties.slug,
      eventType: parties.eventType,
      eventDate: parties.eventDate,
      courtCount: sql<number>`count(${courtMembers.id})::int`,
    })
    .from(parties)
    .leftJoin(courtMembers, eq(courtMembers.partyId, parties.id))
    .where(
      and(eq(parties.ownerUserId, ownerUserId), isNull(parties.deletedAt)),
    )
    .groupBy(parties.id)
    .orderBy(asc(parties.eventDate), asc(parties.createdAt));
}

/**
 * Fetches a party **scoped to its owner**.
 *
 * Ownership is part of the WHERE clause rather than a check after the fact, so
 * there is no code path that loads someone else's party at all.
 */
export async function getOwnedParty(
  partyId: string,
  ownerUserId: string,
  injected?: Db,
): Promise<Party | null> {
  if (!isUuid(partyId)) return null;
  const db = injected ?? getDb();

  const rows = await db
    .select({
      id: parties.id,
      ownerUserId: parties.ownerUserId,
      name: parties.name,
      slug: parties.slug,
      inviteToken: parties.inviteToken,
      eventType: parties.eventType,
      eventDate: parties.eventDate,
      eventLocation: parties.eventLocation,
      notes: parties.notes,
      locale: parties.locale,
      budgetCents: parties.budgetCents,
    })
    .from(parties)
    .where(
      and(
        eq(parties.id, partyId),
        eq(parties.ownerUserId, ownerUserId),
        isNull(parties.deletedAt),
      ),
    )
    .limit(1);

  return rows[0] ?? null;
}

export async function listCourtMembers(
  partyId: string,
  injected?: Db,
): Promise<CourtMember[]> {
  const db = injected ?? getDb();

  return db
    .select({
      id: courtMembers.id,
      fullName: courtMembers.fullName,
      email: courtMembers.email,
      phone: courtMembers.phone,
      roleKey: courtMembers.roleKey,
      customRoleLabel: courtMembers.customRoleLabel,
      sponsorshipCategoryKey: courtMembers.sponsorshipCategoryKey,
      notes: courtMembers.notes,
      sortOrder: courtMembers.sortOrder,
    })
    .from(courtMembers)
    .where(eq(courtMembers.partyId, partyId))
    .orderBy(asc(courtMembers.sortOrder), asc(courtMembers.createdAt));
}

export async function listRoles(
  eventType: EventType,
  injected?: Db,
  locale: Locale = "en",
): Promise<RoleOption[]> {
  const db = injected ?? getDb();

  const rows = await db
    .select({
      key: roleCatalog.key,
      label: roleCatalog.label,
      labelEs: roleCatalog.labelEs,
      category: roleCatalog.category,
      supportsSponsorship: roleCatalog.supportsSponsorship,
      allowsMultiple: roleCatalog.allowsMultiple,
    })
    .from(roleCatalog)
    .where(eq(roleCatalog.eventType, eventType))
    .orderBy(asc(roleCatalog.sortOrder));

  return rows.map((row) => localizeLabel(row, locale));
}

export async function listSponsorships(
  eventType: EventType,
  injected?: Db,
  locale: Locale = "en",
): Promise<SponsorshipOption[]> {
  const db = injected ?? getDb();

  const rows = await db
    .select({
      key: sponsorshipCategories.key,
      label: sponsorshipCategories.label,
      labelEs: sponsorshipCategories.labelEs,
    })
    .from(sponsorshipCategories)
    .where(eq(sponsorshipCategories.eventType, eventType))
    .orderBy(asc(sponsorshipCategories.sortOrder));

  return rows.map((row) => localizeLabel(row, locale));
}

/** Falls back to English when a label hasn't been translated. */
function localizeLabel<T extends { label: string; labelEs: string | null }>(
  row: T,
  locale: Locale,
): Omit<T, "labelEs"> {
  const { labelEs, ...rest } = row;
  return locale === "es" && labelEs ? { ...rest, label: labelEs } : rest;
}
