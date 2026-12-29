"use server";

import { redirect } from "next/navigation";
import { z } from "zod";

import { getActionI18n } from "@/i18n/action";
import { localePath } from "@/i18n/config";
import { requireActionParty } from "@/lib/auth/require";
import { serverEnv } from "@/lib/env";
import { chooseProductAction } from "@/lib/registry/actions";
import { cartLink } from "@/lib/shopify/links";

import { getVariants, type PricedLine } from "./queries";

const linesSchema = z
  .array(
    z.object({
      variantId: z.string().regex(/^\d{1,20}$/),
      quantity: z.number().int().min(1).max(20),
    }),
  )
  .max(40);

export interface PricedBag {
  lines: PricedLine[];
  /** Null until every line can be bought. */
  checkoutUrl: string | null;
}

/** Current prices and a checkout link for the bag kept in the browser. */
export async function priceBagAction(input: unknown): Promise<PricedBag> {
  const { locale } = await getActionI18n();
  const parsed = linesSchema.safeParse(input);
  if (!parsed.success) return { lines: [], checkoutUrl: null };

  const lines = await getVariants(parsed.data, locale);
  const domain = serverEnv.shopifyDomain;
  const ready = lines.length > 0 && lines.every((line) => line.available);
  return {
    lines,
    checkoutUrl:
      domain && ready ? cartLink({ domain, lines, locale, ref: "casa-paris-shop" }) : null,
  };
}

export async function addProductToRegistryAction(formData: FormData): Promise<void> {
  const { party, locale } = await requireActionParty(formData);
  const result = await chooseProductAction({}, formData);
  redirect(
    localePath(
      locale,
      result.ok ? `/dashboard/parties/${party.id}/registry` : "/shop",
    ),
  );
}
