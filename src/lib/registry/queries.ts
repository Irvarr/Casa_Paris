import { and, asc, desc, eq, inArray, isNull } from "drizzle-orm";

import { getDb } from "@/db";
import {
  courtMembers,
  parties,
  products,
  registries,
  registryClaims,
  registryItems,
} from "@/db/schema";
import type { Db } from "@/db/seed/types";
import type { Locale } from "@/i18n/config";
import { generatePublicToken } from "@/lib/tokens";

import { expireHolds } from "./claims";

export type Registry = typeof registries.$inferSelect;
export type RegistryClaim = typeof registryClaims.$inferSelect;
type Item = typeof registryItems.$inferSelect;
type Product = typeof products.$inferSelect;

export const activeStatuses = ["reserved", "confirmed", "purchased"] as const;

/** Creates the registry on first visit, still unpublished. */
export async function ensureRegistry(partyId: string, injected?: Db): Promise<Registry> {
  const db = injected ?? getDb();
  await db
    .insert(registries)
    .values({ partyId, token: generatePublicToken() + generatePublicToken() })
    .onConflictDoNothing();
  const [row] = await db
    .select()
    .from(registries)
    .where(eq(registries.partyId, partyId));
  return row;
}

export async function getRegistry(partyId: string, injected?: Db): Promise<Registry | null> {
  const [row] = await (injected ?? getDb())
    .select()
    .from(registries)
    .where(eq(registries.partyId, partyId));
  return row ?? null;
}

export interface RegistryItemView {
  id: string;
  kind: Item["kind"];
  sponsorshipKey: string | null;
  title: string;
  description: string | null;
  externalUrl: string | null;
  quantity: number;
  claimedQuantity: number;
  isHidden: boolean;
  /** Per unit, or the full cost of something padrinos share. */
  priceCents: number | null;
  currency: string;
  product: {
    id: string;
    handle: string;
    title: string;
    image: string | null;
    variantId: string | null;
    variantTitle: string | null;
    available: boolean;
  } | null;
  assigned: { id: string; fullName: string; email: string | null } | null;
}

function toView(
  item: Item,
  product: Product | null,
  assigned: RegistryItemView["assigned"],
  locale: Locale,
): RegistryItemView {
  const variant =
    product?.variants.find((v) => v.id === item.shopifyVariantId) ??
    product?.variants[0];

  return {
    id: item.id,
    kind: item.kind,
    sponsorshipKey: item.sponsorshipKey,
    title: item.title,
    description: item.description,
    externalUrl: item.externalUrl,
    quantity: item.quantity,
    claimedQuantity: item.claimedQuantity,
    isHidden: item.isHidden,
    // The catalog's price wins: it's what checkout will actually charge.
    priceCents: variant?.priceCents ?? item.priceCents,
    currency: product?.currency ?? "USD",
    product: product
      ? {
          id: product.id,
          handle: product.handle,
          title: (locale === "es" && product.titleEs) || product.title,
          image: product.images[0]?.url ?? null,
          variantId: variant?.id ?? null,
          variantTitle: variant?.title || null,
          available:
            product.active && product.available && (variant?.available ?? false),
        }
      : null,
    assigned,
  };
}

/** Every item on a registry, with unpaid holds that ran out put back first. */
export async function listRegistryItems(
  partyId: string,
  locale: Locale,
  injected?: Db,
): Promise<RegistryItemView[]> {
  const db = injected ?? getDb();
  await expireHolds(db, partyId);

  const rows = await db
    .select({ item: registryItems, product: products, member: courtMembers })
    .from(registryItems)
    .leftJoin(products, eq(products.id, registryItems.productId))
    .leftJoin(
      courtMembers,
      eq(courtMembers.id, registryItems.assignedCourtMemberId),
    )
    .where(eq(registryItems.partyId, partyId))
    .orderBy(asc(registryItems.sortOrder), asc(registryItems.createdAt));

  return rows.map(({ item, product, member }) =>
    toView(
      item,
      product,
      member
        ? { id: member.id, fullName: member.fullName, email: member.email }
        : null,
      locale,
    ),
  );
}

export async function listActiveClaims(
  partyId: string,
  injected?: Db,
): Promise<RegistryClaim[]> {
  return (injected ?? getDb())
    .select()
    .from(registryClaims)
    .where(
      and(
        eq(registryClaims.partyId, partyId),
        inArray(registryClaims.status, [...activeStatuses]),
      ),
    )
    .orderBy(desc(registryClaims.createdAt));
}

/** What a sponsor may know about the event. Never the owner's email or notes. */
const publicParty = {
  id: parties.id,
  name: parties.name,
  eventType: parties.eventType,
  eventDate: parties.eventDate,
  eventLocation: parties.eventLocation,
  locale: parties.locale,
};

export async function getPublicRegistry(token: string, injected?: Db) {
  const [row] = await (injected ?? getDb())
    .select({ party: publicParty, message: registries.message })
    .from(registries)
    .innerJoin(parties, eq(parties.id, registries.partyId))
    .where(
      and(
        eq(registries.token, token),
        eq(registries.isPublished, true),
        isNull(parties.deletedAt),
      ),
    );
  return row ?? null;
}

/** A sponsor's own page. Works even if the registry is later turned off. */
export async function getClaim(claimToken: string, locale: Locale, injected?: Db) {
  const db = injected ?? getDb();
  const load = () =>
    db
      .select({
        claim: registryClaims,
        item: registryItems,
        product: products,
        party: publicParty,
        registryToken: registries.token,
        deliveryNote: registries.deliveryNote,
      })
      .from(registryClaims)
      .innerJoin(registryItems, eq(registryItems.id, registryClaims.itemId))
      .innerJoin(parties, eq(parties.id, registryClaims.partyId))
      .innerJoin(registries, eq(registries.partyId, parties.id))
      .leftJoin(products, eq(products.id, registryItems.productId))
      .where(
        and(eq(registryClaims.claimToken, claimToken), isNull(parties.deletedAt)),
      );

  let [row] = await load();
  if (!row) return null;

  const lapsed =
    row.claim.status === "reserved" &&
    row.claim.expiresAt !== null &&
    row.claim.expiresAt < new Date();
  if (lapsed) {
    await expireHolds(db, row.party.id);
    [row] = await load();
  }

  return {
    claim: row.claim,
    item: toView(row.item, row.product, null, locale),
    party: row.party,
    registryToken: row.registryToken,
    deliveryNote: row.deliveryNote,
  };
}

export interface RegistrySummary {
  total: number;
  covered: number;
  open: number;
  /** Promised or paid, from the order when there is one. */
  coveredCents: number;
}

/** What one claim is worth, sharing the cost of a split item. */
export function claimValue(
  claim: Pick<RegistryClaim, "amountCents" | "quantity">,
  item: Pick<RegistryItemView, "kind" | "priceCents" | "quantity">,
): number {
  if (claim.amountCents !== null) return claim.amountCents;
  if (item.priceCents === null) return 0;
  return item.kind === "in_person"
    ? Math.round((item.priceCents * claim.quantity) / item.quantity)
    : item.priceCents * claim.quantity;
}

export function summarizeRegistry(
  items: RegistryItemView[],
  claims: RegistryClaim[],
): RegistrySummary {
  const covered = items.filter((i) => i.claimedQuantity >= i.quantity).length;
  const byId = new Map(items.map((item) => [item.id, item]));
  const coveredCents = claims
    .filter((claim) => claim.status !== "reserved")
    .reduce((sum, claim) => {
      const item = byId.get(claim.itemId);
      return item ? sum + claimValue(claim, item) : sum;
    }, 0);

  return {
    total: items.length,
    covered,
    open: items.length - covered,
    coveredCents,
  };
}
