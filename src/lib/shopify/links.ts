import type { Locale } from "@/i18n/config";

interface CartLinkInput {
  domain: string;
  lines: { variantId: string; quantity: number }[];
  locale: Locale;
  /** Returned to us on the order webhook, which is how a gift is matched. */
  claimToken?: string;
  /** Shown on the order in Shopify. */
  note?: string;
  /** Appears in Shopify's order attribution. */
  ref?: string;
}

/** A Shopify cart permalink, which opens checkout with the items in it. */
export function cartLink(input: CartLinkInput): string {
  const lines = input.lines
    .map((line) => `${line.variantId}:${line.quantity}`)
    .join(",");
  const params = new URLSearchParams();
  if (input.claimToken) params.set("attributes[casa_claim]", input.claimToken);
  if (input.note) params.set("note", input.note.slice(0, 200));
  if (input.ref) params.set("ref", input.ref);
  params.set("locale", input.locale);
  return `https://${input.domain}/cart/${lines}?${params}`;
}
