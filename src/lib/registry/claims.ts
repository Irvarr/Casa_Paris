import { sql, type SQL } from "drizzle-orm";

import { registryClaims } from "@/db/schema";
import type { Db } from "@/db/seed/types";
import type { Locale } from "@/i18n/config";
import { generateSecretToken } from "@/lib/tokens";

/**
 * Claiming and releasing gifts.
 *
 * Every function here changes the item's count and the claim in ONE statement.
 * Neon's HTTP driver has no interactive transactions, and two statements would
 * let two padrinos buy the same tiara between them.
 */

export const HOLD_HOURS = 24;

type Claim = typeof registryClaims.$inferSelect;

async function rows<T>(db: Db, query: SQL): Promise<T[]> {
  const result = (await db.execute(query)) as unknown as { rows: T[] };
  return result.rows;
}

export interface ClaimInput {
  itemId: string;
  partyId: string;
  quantity: number;
  sponsorName: string;
  sponsorEmail?: string | null;
  message?: string | null;
  locale: Locale;
  /** Set when the owner records a promise someone made in person. */
  confirmed?: boolean;
}

/** Takes the item for a sponsor. Null when someone else got there first. */
export async function claimItem(
  db: Db,
  input: ClaimInput,
): Promise<{ claimToken: string; status: Claim["status"] } | null> {
  const claimToken = generateSecretToken(18);
  const [claim] = await rows<{ status: Claim["status"] }>(
    db,
    sql`
      with taken as (
        update registry_items
        set claimed_quantity = claimed_quantity + ${input.quantity}, updated_at = now()
        where id = ${input.itemId}
          and party_id = ${input.partyId}
          and is_hidden = false
          and claimed_quantity + ${input.quantity} <= quantity
        returning id, party_id, kind
      )
      insert into registry_claims
        (item_id, party_id, claim_token, quantity, sponsor_name, sponsor_email, message, locale, status, expires_at)
      select
        id, party_id, ${claimToken}, ${input.quantity}, ${input.sponsorName},
        ${input.sponsorEmail ?? null}, ${input.message ?? null}, ${input.locale}::locale,
        case when kind = 'in_person' or ${input.confirmed ?? false}
          then 'confirmed' else 'reserved' end::claim_status,
        case when kind = 'in_person' or ${input.confirmed ?? false}
          then null else now() + make_interval(hours => ${HOLD_HOURS}) end
      from taken
      returning status
    `,
  );
  return claim ? { claimToken, status: claim.status } : null;
}

/** Puts back what a set of claims was holding, and marks them. */
function freeing(where: SQL, status: "released" | "expired"): SQL {
  return sql`
    with freed as (
      update registry_claims
      set status = ${status}::claim_status, expires_at = null, updated_at = now()
      where ${where}
      returning id, item_id, quantity, is_duplicate
    ), counts as (
      select item_id, sum(quantity)::int as quantity
      from freed where not is_duplicate group by item_id
    ), returned as (
      update registry_items item
      set claimed_quantity = greatest(0, item.claimed_quantity - counts.quantity), updated_at = now()
      from counts where item.id = counts.item_id
      returning item.id
    )
    select id from freed
  `;
}

/**
 * Gives an item back. A paid gift is only released by a refund or by the
 * event's owner, never by the sponsor's own link.
 */
export async function releaseClaim(
  db: Db,
  target: { token: string } | { id: string; partyId: string },
  { evenIfPurchased = false } = {},
): Promise<boolean> {
  const which =
    "token" in target
      ? sql`claim_token = ${target.token}`
      : sql`id = ${target.id} and party_id = ${target.partyId}`;
  const states = evenIfPurchased
    ? sql`('reserved', 'confirmed', 'purchased')`
    : sql`('reserved', 'confirmed')`;
  const freed = await rows(
    db,
    freeing(sql`${which} and status in ${states}`, "released"),
  );
  return freed.length > 0;
}

/** Returns unpaid holds that ran out. Called before a registry is read. */
export async function expireHolds(db: Db, partyId: string): Promise<number> {
  const freed = await rows(
    db,
    freeing(
      sql`party_id = ${partyId} and status = 'reserved' and expires_at < now()`,
      "expired",
    ),
  );
  return freed.length;
}

/**
 * Records a paid gift and returns its id. If the hold had lapsed it tries to
 * take the item again; if someone else has it by then, the claim is kept and
 * flagged as a duplicate, because real money was spent and the owner must know.
 */
export async function markPurchased(
  db: Db,
  claimToken: string,
  payment: {
    amountCents?: number | null;
    orderId?: string | null;
    orderName?: string | null;
  } = {},
): Promise<string | null> {
  const [claim] = await rows<{ id: string }>(
    db,
    sql`
      with target as (
        select id, item_id, quantity, status from registry_claims
        where claim_token = ${claimToken} and status <> 'purchased'
        for update
      ), retaken as (
        update registry_items item
        set claimed_quantity = item.claimed_quantity + target.quantity, updated_at = now()
        from target
        where item.id = target.item_id
          and target.status in ('expired', 'released')
          and item.claimed_quantity + target.quantity <= item.quantity
        returning item.id
      )
      update registry_claims claim
      set status = 'purchased',
          purchased_at = now(),
          expires_at = null,
          updated_at = now(),
          amount_cents = coalesce(${payment.amountCents ?? null}::int, claim.amount_cents),
          shopify_order_id = coalesce(${payment.orderId ?? null}::text, claim.shopify_order_id),
          shopify_order_name = coalesce(${payment.orderName ?? null}::text, claim.shopify_order_name),
          is_duplicate = target.status in ('expired', 'released')
            and not exists (select 1 from retaken)
      from target
      where claim.id = target.id
      returning claim.id
    `,
  );
  return claim?.id ?? null;
}
