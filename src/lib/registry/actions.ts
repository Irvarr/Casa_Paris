"use server";

import { and, eq, inArray, ne, or, sql } from "drizzle-orm";
import { z } from "zod";

import { getDb } from "@/db";
import {
  courtMembers,
  products,
  registries,
  registryClaims,
  registryItems,
} from "@/db/schema";
import { errorText } from "@/i18n/action";
import { localePath } from "@/i18n/config";
import { fmt } from "@/i18n/define";
import { parseMoney } from "@/i18n/format";
import { getMessages } from "@/i18n/messages";
import { requireActionParty } from "@/lib/auth/require";
import { sendEmail } from "@/lib/email/resend";
import { renderEmail } from "@/lib/email/templates/layout";
import { absoluteUrl } from "@/lib/env";
import { isUuid } from "@/lib/ids";
import type { ActionState } from "@/lib/parties/actions";
import { listCourtMembers, listSponsorships } from "@/lib/parties/queries";
import { allowEventEmail } from "@/lib/rate-limit";
import { revalidateLocalized } from "@/lib/revalidate";

import { claimItem, releaseClaim } from "./claims";
import { ensureRegistry } from "./queries";

const done = (): ActionState => ({ ok: true, at: Date.now() });

function refresh(partyId: string) {
  revalidateLocalized(`/dashboard/parties/${partyId}`);
  revalidateLocalized(`/dashboard/parties/${partyId}/registry`);
  revalidateLocalized(`/dashboard/parties/${partyId}/budget`);
}

const text = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .transform((value) => value || null);

const settingsSchema = z.object({
  message: text(1000),
  deliveryNote: text(600),
});

export async function saveRegistrySettingsAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const { party, t } = await requireActionParty(formData);
  const parsed = settingsSchema.safeParse({
    message: formData.get("message") ?? "",
    deliveryNote: formData.get("deliveryNote") ?? "",
  });
  if (!parsed.success) return { error: t.errors.checkForm };

  await ensureRegistry(party.id);
  await getDb()
    .update(registries)
    .set({ ...parsed.data, updatedAt: new Date() })
    .where(eq(registries.partyId, party.id));
  refresh(party.id);
  return done();
}

export async function setRegistryPublishedAction(formData: FormData): Promise<void> {
  const { party } = await requireActionParty(formData);
  await ensureRegistry(party.id);
  await getDb()
    .update(registries)
    .set({
      isPublished: formData.get("publish") === "true",
      updatedAt: new Date(),
    })
    .where(eq(registries.partyId, party.id));
  refresh(party.id);
}

/** Adds the ticked traditions, linked to whoever holds that role in the court. */
export async function addSponsorshipItemsAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const { party, t } = await requireActionParty(formData);
  const wanted = new Set(formData.getAll("sponsorship").map(String));
  const catalog = await listSponsorships(party.eventType, undefined, party.locale);
  const chosen = catalog.filter((option) => wanted.has(option.key));
  if (chosen.length === 0) return { error: t.errors.pickOne };

  await ensureRegistry(party.id);
  const court = await listCourtMembers(party.id);
  const order = new Map(catalog.map((option, index) => [option.key, index]));

  const existing = await getDb()
    .select({ key: registryItems.sponsorshipKey })
    .from(registryItems)
    .where(
      and(
        eq(registryItems.partyId, party.id),
        inArray(
          registryItems.sponsorshipKey,
          chosen.map((option) => option.key),
        ),
      ),
    );
  const already = new Set(existing.map((row) => row.key));

  const rows = chosen
    .filter((option) => !already.has(option.key))
    .map((option) => {
      const sponsors = court.filter(
        (member) => member.sponsorshipCategoryKey === option.key,
      );
      return {
        partyId: party.id,
        kind: "in_person" as const,
        sponsorshipKey: option.key,
        title: option.label,
        quantity: Math.max(1, Math.min(sponsors.length, 99)),
        assignedCourtMemberId: sponsors.length === 1 ? sponsors[0].id : null,
        sortOrder: order.get(option.key) ?? 0,
      };
    });
  if (rows.length > 0) await getDb().insert(registryItems).values(rows);

  refresh(party.id);
  return done();
}

const itemSchema = z
  .object({
    kind: z.enum(["in_person", "link", "product"]),
    title: z.string().trim().min(1, "itemRequired").max(140),
    description: text(800),
    externalUrl: z.string().trim().max(2000),
    price: z.string().trim(),
    quantity: z.coerce
      .number("quantityInvalid")
      .int("quantityInvalid")
      .min(1, "quantityInvalid")
      .max(99, "quantityInvalid"),
    sponsorshipKey: text(60),
    assigned: z.string(),
  })
  .transform((value, ctx) => {
    const priceCents = value.price === "" ? null : parseMoney(value.price);
    if (value.price !== "" && priceCents === null) {
      ctx.addIssue({ code: "custom", message: "amountInvalid" });
    }
    let externalUrl: string | null = null;
    if (value.kind === "link") {
      externalUrl = safeHttpUrl(value.externalUrl);
      if (!externalUrl) ctx.addIssue({ code: "custom", message: "urlInvalid" });
    }
    return { ...value, priceCents, externalUrl };
  });

/** Only web links: `javascript:` in an href would run on the sponsor's page. */
function safeHttpUrl(value: string): string | null {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:"
      ? url.toString()
      : null;
  } catch {
    return null;
  }
}

function readItem(formData: FormData) {
  const get = (name: string) => String(formData.get(name) ?? "");
  return itemSchema.safeParse({
    kind: get("kind"),
    title: get("title"),
    description: get("description"),
    externalUrl: get("externalUrl"),
    price: get("price"),
    quantity: get("quantity") || "1",
    sponsorshipKey: get("sponsorshipKey"),
    assigned: get("assigned"),
  });
}

/** A court member id from the form counts only if they belong to this event. */
async function ownCourtMember(partyId: string, id: string): Promise<string | null> {
  if (!isUuid(id)) return null;
  const [member] = await getDb()
    .select({ id: courtMembers.id })
    .from(courtMembers)
    .where(and(eq(courtMembers.id, id), eq(courtMembers.partyId, partyId)));
  return member?.id ?? null;
}

export async function addRegistryItemAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const { party, t } = await requireActionParty(formData);
  const parsed = readItem(formData);
  if (!parsed.success) return { error: errorText(t, parsed.error.issues) };
  if (parsed.data.kind === "product") return { error: t.errors.checkForm };

  await ensureRegistry(party.id);
  await getDb()
    .insert(registryItems)
    .values({
      partyId: party.id,
      kind: parsed.data.kind,
      title: parsed.data.title,
      description: parsed.data.description,
      externalUrl: parsed.data.externalUrl,
      priceCents: parsed.data.priceCents,
      quantity: parsed.data.quantity,
      sponsorshipKey: parsed.data.sponsorshipKey,
      assignedCourtMemberId: await ownCourtMember(party.id, parsed.data.assigned),
      sortOrder: 1000,
    });
  refresh(party.id);
  return done();
}

export async function updateRegistryItemAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const { party, t } = await requireActionParty(formData);
  const itemId = formData.get("itemId");
  const parsed = readItem(formData);
  if (!isUuid(itemId)) return { error: t.errors.checkForm };
  if (!parsed.success) return { error: errorText(t, parsed.error.issues) };

  const { kind, quantity } = parsed.data;
  const updated = await getDb()
    .update(registryItems)
    .set({
      kind,
      title: parsed.data.title,
      description: parsed.data.description,
      quantity,
      assignedCourtMemberId: await ownCourtMember(party.id, parsed.data.assigned),
      updatedAt: new Date(),
      // A shop item keeps its product and its live price; only leaving the
      // shop clears them.
      ...(kind === "product"
        ? {}
        : {
            priceCents: parsed.data.priceCents,
            externalUrl: parsed.data.externalUrl,
            productId: null,
            shopifyVariantId: null,
          }),
    })
    .where(
      and(
        eq(registryItems.id, itemId),
        eq(registryItems.partyId, party.id),
        // Checked here, not in a read first, so a claim can't slip between.
        sql`${registryItems.claimedQuantity} <= ${quantity}`,
        // Someone may be paying for it right now, so a chosen shop item stays one.
        kind === "product"
          ? eq(registryItems.kind, "product")
          : or(ne(registryItems.kind, "product"), eq(registryItems.claimedQuantity, 0)),
      ),
    )
    .returning({ id: registryItems.id });

  if (updated.length === 0) {
    const [item] = await getDb()
      .select({ kind: registryItems.kind })
      .from(registryItems)
      .where(and(eq(registryItems.id, itemId), eq(registryItems.partyId, party.id)));
    return {
      error:
        item?.kind === "product" && kind !== "product"
          ? t.errors.shopItemTaken
          : t.errors.quantityBelowClaimed,
    };
  }
  refresh(party.id);
  return done();
}

/** Points an item at a shop product, or adds the product as a new item. */
export async function chooseProductAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const { party, t } = await requireActionParty(formData);
  const productId = formData.get("productId");
  if (!isUuid(productId)) return { error: t.errors.checkForm };

  const [product] = await getDb()
    .select()
    .from(products)
    .where(and(eq(products.id, productId), eq(products.active, true)));
  const variant =
    product?.variants.find((v) => v.id === formData.get("variantId")) ??
    product?.variants.find((v) => v.available) ??
    product?.variants[0];
  if (!product || !variant) return { error: t.errors.checkForm };

  const values = {
    kind: "product" as const,
    productId: product.id,
    shopifyVariantId: variant.id,
    externalUrl: null,
    priceCents: variant.priceCents,
  };

  const itemId = formData.get("itemId");
  if (isUuid(itemId)) {
    const updated = await getDb()
      .update(registryItems)
      .set({ ...values, updatedAt: new Date() })
      .where(
        and(
          eq(registryItems.id, itemId),
          eq(registryItems.partyId, party.id),
          eq(registryItems.claimedQuantity, 0),
        ),
      )
      .returning({ id: registryItems.id });
    if (updated.length === 0) return { error: t.errors.itemTaken };
  } else {
    await ensureRegistry(party.id);
    await getDb()
      .insert(registryItems)
      .values({
        ...values,
        partyId: party.id,
        title:
          (party.locale === "es" && product.titleEs) || product.title,
        sponsorshipKey: product.sponsorshipKeys[0] ?? null,
        sortOrder: 1000,
      });
  }
  refresh(party.id);
  return done();
}

export async function toggleItemHiddenAction(formData: FormData): Promise<void> {
  const { party } = await requireActionParty(formData);
  const itemId = formData.get("itemId");
  if (!isUuid(itemId)) return;
  await getDb()
    .update(registryItems)
    .set({ isHidden: sql`not ${registryItems.isHidden}`, updatedAt: new Date() })
    .where(and(eq(registryItems.id, itemId), eq(registryItems.partyId, party.id)));
  refresh(party.id);
}

export async function removeRegistryItemAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const { party, t } = await requireActionParty(formData);
  const itemId = formData.get("itemId");
  if (!isUuid(itemId)) return { error: t.errors.checkForm };

  // Deleting would take the sponsor's claim with it, so a chosen item stays.
  const removed = await getDb()
    .delete(registryItems)
    .where(
      and(
        eq(registryItems.id, itemId),
        eq(registryItems.partyId, party.id),
        sql`not exists (
          select 1 from ${registryClaims} c
          where c.item_id = ${registryItems.id}
            and c.status in ('reserved', 'confirmed', 'purchased')
        )`,
      ),
    )
    .returning({ id: registryItems.id });
  if (removed.length === 0) return { error: t.errors.itemHasClaims };
  refresh(party.id);
  return done();
}

/** Records a yes the owner got by phone or at a family dinner. */
export async function markCoveredAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const { party, t } = await requireActionParty(formData);
  const itemId = formData.get("itemId");
  const name = String(formData.get("sponsorName") ?? "").trim().slice(0, 120);
  if (!isUuid(itemId)) return { error: t.errors.checkForm };
  if (!name) return { error: t.errors.nameRequired };

  const claim = await claimItem(getDb(), {
    itemId,
    partyId: party.id,
    quantity: 1,
    sponsorName: name,
    locale: party.locale,
    confirmed: true,
  });
  if (!claim) return { error: t.errors.itemTaken };
  refresh(party.id);
  return done();
}

export async function releaseClaimAction(formData: FormData): Promise<void> {
  const { party } = await requireActionParty(formData);
  const claimId = formData.get("claimId");
  if (!isUuid(claimId)) return;
  await releaseClaim(
    getDb(),
    { id: claimId, partyId: party.id },
    { evenIfPurchased: true },
  );
  refresh(party.id);
}

export async function toggleThankedAction(formData: FormData): Promise<void> {
  const { party } = await requireActionParty(formData);
  const claimId = formData.get("claimId");
  if (!isUuid(claimId)) return;
  await getDb()
    .update(registryClaims)
    .set({
      thankedAt: sql`case when ${registryClaims.thankedAt} is null then now() end`,
      updatedAt: new Date(),
    })
    .where(
      and(eq(registryClaims.id, claimId), eq(registryClaims.partyId, party.id)),
    );
  refresh(party.id);
}

/** Emails the court member an item is meant for. */
export async function emailSponsorAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const { party, t, user } = await requireActionParty(formData);
  const itemId = formData.get("itemId");
  if (!isUuid(itemId)) return { error: t.errors.checkForm };
  if (!process.env.RESEND_API_KEY) return { error: t.errors.emailNotConfigured };

  const [row] = await getDb()
    .select({
      title: registryItems.title,
      email: courtMembers.email,
      name: courtMembers.fullName,
      token: registries.token,
    })
    .from(registryItems)
    .innerJoin(courtMembers, eq(courtMembers.id, registryItems.assignedCourtMemberId))
    .innerJoin(registries, eq(registries.partyId, registryItems.partyId))
    .where(and(eq(registryItems.id, itemId), eq(registryItems.partyId, party.id)));
  if (!row?.email) return { error: t.errors.emailInvalid };
  if (!(await allowEventEmail(user.id, row.email))) {
    return { error: t.errors.emailDailyLimit };
  }

  const copy = getMessages(party.locale).email;
  const values = { event: party.name, item: row.title, name: row.name };
  const result = await sendEmail({
    to: row.email,
    subject: fmt(
      party.eventType === "quinceanera" ? copy.askSubject : copy.askSubjectWedding,
      values,
    ),
    ...renderEmail({
      locale: party.locale,
      heading: party.name,
      blocks: [
        { kind: "text", text: fmt(copy.hello, values) },
        { kind: "text", text: fmt(copy.askBody, values) },
        { kind: "text", text: copy.askBody2 },
        {
          kind: "button",
          label: copy.askButton,
          url: absoluteUrl(
            localePath(party.locale, `/registry/${row.token}/${itemId}`),
          ),
        },
      ],
    }),
  });
  if (!result.ok) return { error: t.errors.emailSendFailed };
  return done();
}
