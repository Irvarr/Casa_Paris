"use server";

import { after } from "next/server";
import { z } from "zod";

import { getDb } from "@/db";
import { localePath } from "@/i18n/config";
import { publishArticle, unpublishArticle } from "@/lib/articles/queries";
import { serverEnv } from "@/lib/env";
import type { ActionState } from "@/lib/parties/actions";
import { revalidateSite } from "@/lib/revalidate";
import { pingIndexNow } from "@/lib/seo/indexnow";
import { syncCatalog } from "@/lib/shopify/catalog";
import { notifyVendorApproved } from "@/lib/vendors/notify";

import {
  approveVendor,
  getLatestQuiz,
  hideVendor,
  publishQuiz,
  toggleFeatured,
  unpublishQuiz,
} from "./queries";
import { requireAdmin } from "./require";

const idSchema = z.uuid();
const idFrom = (formData: FormData) => idSchema.parse(formData.get("id"));

/** Every selected guide or quiz, so a whole set can go live in one click. */
export async function setContentLiveAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const live = formData.get("live") === "1";
  const kind = z.enum(["article", "quiz"]).parse(formData.get("kind"));
  const ids = z.array(idSchema).max(200).parse(formData.getAll("id"));

  const changed: string[] = [];
  for (const id of ids) {
    if (kind === "article") {
      const page = await (live ? publishArticle(id) : unpublishArticle(id));
      if (page) changed.push(localePath(page.locale, `/guides/${page.slug}`));
    } else if (live) {
      await publishQuiz(id);
    } else if (await getLatestQuiz(id)) {
      await unpublishQuiz(id);
    }
  }
  revalidateSite();
  after(() => pingIndexNow(changed));
}

export async function approveVendorAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const vendor = await approveVendor(idFrom(formData));
  revalidateSite();
  if (vendor) {
    after(async () => {
      await notifyVendorApproved(vendor);
      await pingIndexNow([`/vendor/${vendor.slug}`, `/es/vendor/${vendor.slug}`]);
    });
  }
}

export async function hideVendorAction(formData: FormData): Promise<void> {
  await requireAdmin();
  await hideVendor(idFrom(formData));
  revalidateSite();
}

export async function toggleFeaturedAction(formData: FormData): Promise<void> {
  await requireAdmin();
  await toggleFeatured(idFrom(formData));
  revalidateSite();
}

export async function syncCatalogAction(
  prev: ActionState,
): Promise<ActionState & { message?: string }> {
  void prev;
  await requireAdmin();
  const domain = serverEnv.shopifyDomain;
  if (!domain) return { error: "Set SHOPIFY_STORE_DOMAIN first." };
  try {
    const result = await syncCatalog(getDb(), {
      domain,
      token: serverEnv.shopifyStorefrontToken,
    });
    revalidateSite();
    return {
      ok: true,
      message: `Copied ${result.products} products and ${result.collections} collections. Removed ${result.removed}.`,
    };
  } catch (error) {
    console.error("Catalog sync failed", error);
    const reason = error instanceof Error ? error.message : "unknown error";
    return { error: `Couldn't copy the catalog (${reason}). The site keeps the last copy.` };
  }
}
