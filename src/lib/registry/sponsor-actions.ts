"use server";

import { redirect } from "next/navigation";
import { after } from "next/server";
import { z } from "zod";

import { getDb } from "@/db";
import { errorText, getActionI18n } from "@/i18n/action";
import { localePath } from "@/i18n/config";
import { isUuid } from "@/lib/ids";
import { allowRequest } from "@/lib/rate-limit";
import { revalidateLocalized } from "@/lib/revalidate";

import { claimItem, expireHolds, markPurchased, releaseClaim } from "./claims";
import { notifyClaim } from "./notify";
import { getClaim, getPublicRegistry, listRegistryItems } from "./queries";

export interface SponsorState {
  error?: string;
}

const claimSchema = z.object({
  sponsorName: z.string().trim().min(1, "nameRequired").max(120),
  sponsorEmail: z.union([z.literal(""), z.email("emailInvalid").max(320)]),
  message: z.string().trim().max(1000),
  quantity: z.coerce
    .number("quantityInvalid")
    .int("quantityInvalid")
    .min(1, "quantityInvalid")
    .max(99, "quantityInvalid"),
});

/**
 * Sponsors have no account: the registry token in the link is what lets them
 * in, and it's looked up again here rather than trusting ids in the form.
 */
export async function claimAction(
  _prev: SponsorState,
  formData: FormData,
): Promise<SponsorState> {
  const { locale, t } = await getActionI18n();
  const parsed = claimSchema.safeParse({
    sponsorName: formData.get("sponsorName") ?? "",
    sponsorEmail: String(formData.get("sponsorEmail") ?? "").trim(),
    message: formData.get("message") ?? "",
    quantity: formData.get("quantity") ?? "1",
  });
  if (!parsed.success) return { error: errorText(t, parsed.error.issues) };

  if (!(await allowRequest("claim", { limit: 20, windowSeconds: 3600 }))) {
    return { error: t.errors.tooMany };
  }

  const registry = await getPublicRegistry(String(formData.get("token") ?? ""));
  const itemId = formData.get("itemId");
  if (!registry || !isUuid(itemId)) return { error: t.errors.checkForm };

  await expireHolds(getDb(), registry.party.id);
  const items = await listRegistryItems(registry.party.id, locale);
  const item = items.find((candidate) => candidate.id === itemId);
  if (item?.kind === "product" && !item.product?.available) {
    return { error: t.sponsor.soldOut };
  }

  const claim = await claimItem(getDb(), {
    itemId,
    partyId: registry.party.id,
    quantity: parsed.data.quantity,
    sponsorName: parsed.data.sponsorName,
    sponsorEmail: parsed.data.sponsorEmail.toLowerCase() || null,
    message: parsed.data.message || null,
    locale,
  });
  if (!claim) return { error: t.sponsor.taken };

  after(() => notifyClaim(claim.claimToken, { sponsorToo: true }));
  refreshOwner(registry.party.id);
  redirect(localePath(locale, `/registry/claim/${claim.claimToken}`));
}

function refreshOwner(partyId: string) {
  revalidateLocalized(`/dashboard/parties/${partyId}`);
  revalidateLocalized(`/dashboard/parties/${partyId}/registry`);
}

/**
 * "I've bought it", for other stores only. A shop gift is marked by the signed
 * order webhook, never on the sponsor's word.
 */
export async function markBoughtAction(formData: FormData): Promise<void> {
  const { locale } = await getActionI18n();
  const token = String(formData.get("claimToken") ?? "");
  const found = await getClaim(token, locale);
  if (found?.item.kind === "link" && found.claim.status === "reserved") {
    if (await markPurchased(getDb(), token)) {
      after(() => notifyClaim(token, { sponsorToo: false }));
      refreshOwner(found.party.id);
    }
  }
  redirect(localePath(locale, `/registry/claim/${encodeURIComponent(token)}`));
}

export async function cancelClaimAction(formData: FormData): Promise<void> {
  const { locale } = await getActionI18n();
  const token = String(formData.get("claimToken") ?? "");
  const found = await getClaim(token, locale);
  if (found && (await releaseClaim(getDb(), { token }))) {
    refreshOwner(found.party.id);
  }
  redirect(localePath(locale, `/registry/claim/${encodeURIComponent(token)}`));
}
