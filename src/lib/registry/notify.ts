import "server-only";
import { eq } from "drizzle-orm";

import { getDb } from "@/db";
import {
  parties,
  products,
  registryClaims,
  registryItems,
  users,
} from "@/db/schema";
import { localePath } from "@/i18n/config";
import { fmt } from "@/i18n/define";
import { getMessages } from "@/i18n/messages";
import { sendEmail } from "@/lib/email/resend";
import { renderEmail, type EmailBlock } from "@/lib/email/templates/layout";
import { absoluteUrl } from "@/lib/env";

/**
 * Tells the owner, and the sponsor if they left an address, that something was
 * chosen or paid. A failed email never undoes the gift.
 */
export async function notifyClaim(
  claimToken: string,
  { sponsorToo }: { sponsorToo: boolean },
): Promise<void> {
  if (!process.env.RESEND_API_KEY) return;

  const [row] = await getDb()
    .select({
      claim: registryClaims,
      itemTitle: registryItems.title,
      productTitle: products.title,
      party: {
        id: parties.id,
        name: parties.name,
        locale: parties.locale,
      },
      ownerEmail: users.email,
    })
    .from(registryClaims)
    .innerJoin(registryItems, eq(registryItems.id, registryClaims.itemId))
    .innerJoin(parties, eq(parties.id, registryClaims.partyId))
    .innerJoin(users, eq(users.id, parties.ownerUserId))
    .leftJoin(products, eq(products.id, registryItems.productId))
    .where(eq(registryClaims.claimToken, claimToken));
  if (!row) return;

  const { claim, party } = row;
  const values = {
    name: claim.sponsorName,
    item: row.itemTitle,
    event: party.name,
  };

  const owner = getMessages(party.locale).email;
  const status = claim.isDuplicate
    ? owner.claimedDuplicate
    : (claim.paidUnits ?? 0) > claim.quantity
      ? fmt(getMessages(party.locale).registry.claimExtra, {
          paid: claim.paidUnits ?? 0,
          needed: claim.quantity,
        })
    : claim.status === "purchased"
      ? owner.claimedPaid
      : claim.status === "confirmed"
        ? owner.claimedConfirmed
        : owner.claimedReserved;
  const blocks: EmailBlock[] = [{ kind: "text", text: status }];
  if (claim.message) blocks.push({ kind: "quote", text: claim.message });
  if (claim.sponsorEmail) {
    blocks.push({
      kind: "text",
      text: fmt(owner.claimedContact, { email: claim.sponsorEmail }),
    });
  }
  blocks.push({
    kind: "button",
    label: owner.claimedButton,
    url: absoluteUrl(
      localePath(party.locale, `/dashboard/parties/${party.id}/registry`),
    ),
  });

  const sends = [
    sendEmail({
      to: row.ownerEmail,
      subject: fmt(owner.claimedSubject, values),
      ...renderEmail({
        locale: party.locale,
        heading: fmt(owner.claimedHeading, values),
        blocks,
      }),
    }),
  ];

  if (sponsorToo && claim.sponsorEmail) {
    const t = getMessages(claim.locale).email;
    sends.push(
      sendEmail({
        to: claim.sponsorEmail,
        subject: fmt(t.holdSubject, values),
        ...renderEmail({
          locale: claim.locale,
          heading: fmt(t.holdHeading, values),
          blocks: [
            {
              kind: "text",
              text: fmt(
                claim.status === "reserved" ? t.holdReserved : t.holdConfirmed,
                values,
              ),
            },
            {
              kind: "button",
              label: t.holdButton,
              url: absoluteUrl(
                localePath(claim.locale, `/registry/claim/${claimToken}`),
              ),
            },
          ],
        }),
      }),
    );
  }

  const results = await Promise.all(sends);
  for (const result of results) {
    if (!result.ok) console.error(`Registry email failed: ${result.error}`);
  }
}
