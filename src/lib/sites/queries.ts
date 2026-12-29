import { and, eq, isNull } from "drizzle-orm";

import { getDb } from "@/db";
import { eventSites, guests, parties, registries } from "@/db/schema";
import type { Db } from "@/db/seed/types";
import type { Party } from "@/lib/parties/queries";

import { parseSiteContent, starterContent, type SiteContent } from "./schema";

export type EventSite = Omit<typeof eventSites.$inferSelect, "content"> & {
  content: SiteContent;
};

/** Creates the site on first visit to its editor, unpublished. */
export async function ensureSite(party: Party, injected?: Db): Promise<EventSite> {
  const db = injected ?? getDb();
  await db
    .insert(eventSites)
    .values({
      partyId: party.id,
      slug: party.slug,
      content: starterContent(party.eventType, party.locale),
    })
    .onConflictDoNothing();
  const [row] = await db
    .select()
    .from(eventSites)
    .where(eq(eventSites.partyId, party.id));
  return { ...row, content: parseSiteContent(row.content) };
}

export async function getSiteStatus(partyId: string, injected?: Db) {
  const [row] = await (injected ?? getDb())
    .select({ slug: eventSites.slug, isPublished: eventSites.isPublished })
    .from(eventSites)
    .where(eq(eventSites.partyId, partyId));
  return row ?? null;
}

/** Published or not: the caller decides whether this visitor may see it. */
export async function getSiteBySlug(slug: string, injected?: Db) {
  const [row] = await (injected ?? getDb())
    .select({
      site: eventSites,
      party: {
        id: parties.id,
        name: parties.name,
        ownerUserId: parties.ownerUserId,
        eventType: parties.eventType,
        eventDate: parties.eventDate,
        eventLocation: parties.eventLocation,
        locale: parties.locale,
      },
      registryToken: registries.token,
      registryPublished: registries.isPublished,
    })
    .from(eventSites)
    .innerJoin(parties, eq(parties.id, eventSites.partyId))
    .leftJoin(registries, eq(registries.partyId, parties.id))
    .where(and(eq(eventSites.slug, slug), isNull(parties.deletedAt)));
  if (!row) return null;

  return {
    site: { ...row.site, content: parseSiteContent(row.site.content) },
    party: row.party,
    registryToken: row.registryPublished ? row.registryToken : null,
  };
}

/** A guest's own invitation, if the token in their link belongs to this event. */
export async function getGuestForSite(
  partyId: string,
  inviteToken: string,
  injected?: Db,
) {
  const [guest] = await (injected ?? getDb())
    .select({
      fullName: guests.fullName,
      inviteToken: guests.inviteToken,
      rsvpStatus: guests.rsvpStatus,
    })
    .from(guests)
    .where(and(eq(guests.partyId, partyId), eq(guests.inviteToken, inviteToken)));
  return guest ?? null;
}
