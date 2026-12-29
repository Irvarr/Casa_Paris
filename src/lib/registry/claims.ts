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
        returning id, party_id, kind, product_id, shopify_variant_id
      )
      insert into registry_claims
        (item_id, party_id, claim_token, quantity, sponsor_name, sponsor_email, message, locale, product_id, shopify_variant_id, status, expires_at)
      select
        id, party_id, ${claimToken}, ${input.quantity}, ${input.sponsorName},
        ${input.sponsorEmail ?? null}, ${input.message ?? null}, ${input.locale}::locale,
        product_id, shopify_variant_id,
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
 * Records a gift bought at another store, on the sponsor's word. Returns the
 * claim's id, or null when it was already marked.
 */
export async function markPurchased(
  db: Db,
  claimToken: string,
): Promise<string | null> {
  const [claim] = await rows<{ id: string; quantity: number }>(
    db,
    sql`
      select id, quantity from registry_claims
      where claim_token = ${claimToken} and status <> 'purchased'
    `,
  );
  if (!claim) return null;
  return (await applyPayment(db, claim.id, { units: claim.quantity, reopen: true }))
    ? claim.id
    : null;
}

export interface Payment {
  /** Units paid for and not refunded. */
  units: number;
  amountCents?: number | null;
  paidUnits?: number | null;
  orderName?: string | null;
  /** Only a payment may bring back a claim that lapsed or was released. */
  reopen: boolean;
}

/**
 * Makes a claim match what was really paid, and the item's count with it.
 *
 * Paying for fewer than were claimed gives the rest back. If someone else has
 * the item by now, the claim is kept and flagged as a duplicate, because real
 * money was spent and the owner must know. Applying the same payment twice
 * changes nothing.
 */
export async function applyPayment(
  db: Db,
  claimId: string,
  { units, amountCents = null, paidUnits = null, orderName = null, reopen }: Payment,
): Promise<Claim["status"] | null> {
  const eligible =
    units > 0 && reopen ? sql`true` : sql`claim.status = 'purchased'`;
  const [claim] = await rows<{ status: Claim["status"] }>(
    db,
    sql`
      with target as (
        select claim.id, claim.item_id,
          case when claim.status in ('reserved', 'confirmed', 'purchased')
            and not claim.is_duplicate then claim.quantity else 0 end as held
        from registry_claims claim
        where claim.id = ${claimId} and ${eligible}
        for update
      ), settled as (
        select target.*,
          least(${units}::int, item.quantity - item.claimed_quantity + target.held) as counted
        from registry_items item
        join target on target.item_id = item.id
        for update of item
      ), moved as (
        update registry_items item
        set claimed_quantity = item.claimed_quantity - settled.held + settled.counted,
            updated_at = now()
        from settled where item.id = settled.item_id
      )
      update registry_claims claim
      set status = case when ${units}::int > 0 then 'purchased' else 'released' end::claim_status,
          quantity = case
            when settled.counted > 0 then settled.counted
            when ${units}::int > 0 then ${units}::int
            else claim.quantity end,
          is_duplicate = ${units}::int > 0 and settled.counted = 0,
          purchased_at = coalesce(claim.purchased_at, now()),
          expires_at = null,
          amount_cents = ${amountCents}::int,
          paid_units = ${paidUnits}::int,
          shopify_order_name = ${orderName}::text,
          updated_at = now()
      from settled
      where claim.id = settled.id
      returning claim.status
    `,
  );
  return claim?.status ?? null;
}
