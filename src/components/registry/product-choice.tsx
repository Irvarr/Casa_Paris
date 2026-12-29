"use client";

import Image from "next/image";
import { useActionState } from "react";

import { button, FormError } from "@/components/ui";
import { useLocale, useMessages } from "@/i18n/client";
import { plural } from "@/i18n/define";
import { formatMoney } from "@/i18n/format";
import type { ActionState } from "@/lib/parties/actions";
import { chooseProductAction } from "@/lib/registry/actions";
import type { ProductCard } from "@/lib/shop/queries";

/** Shop products that suit one registry item, or that can become a new one. */
export function ProductChoice({
  partyId,
  itemId,
  products,
}: {
  partyId: string;
  itemId?: string;
  products: ProductCard[];
}) {
  const t = useMessages("registry");
  const locale = useLocale();
  const [state, action, pending] = useActionState<ActionState, FormData>(
    chooseProductAction,
    {},
  );
  if (products.length === 0) return null;

  return (
    <details className="group">
      <summary className={`${button.link} inline-flex min-h-10 list-none items-center [&::-webkit-details-marker]:hidden`}>
        {t.shopPick}
        <span className="ml-1 font-normal">
          ({plural(locale, t.shopPickCount, products.length)})
        </span>
      </summary>
      <FormError>{state.error}</FormError>
      <ul className="mt-3 grid grid-cols-2 gap-4 sm:grid-cols-3">
        {products.map((product) => (
          <li key={product.id} className="flex flex-col">
            {product.image ? (
              <Image
                src={product.image}
                alt=""
                width={240}
                height={240}
                className="aspect-square w-full rounded-brand object-cover"
              />
            ) : null}
            <p className="mt-2 text-sm font-semibold">{product.title}</p>
            <p className="text-sm text-brand-text-light">
              {formatMoney(product.priceCents, locale, product.currency)}
            </p>
            <form action={action} className="mt-auto flex flex-col gap-2 pt-2">
              <input type="hidden" name="partyId" value={partyId} />
              {itemId ? <input type="hidden" name="itemId" value={itemId} /> : null}
              <input type="hidden" name="productId" value={product.id} />
              {product.variants.length > 1 ? (
                <select
                  name="variantId"
                  aria-label={t.shopVariant}
                  className="min-h-10 rounded-brand border border-brand-border bg-brand-bg px-2 text-sm"
                >
                  {product.variants.map((variant) => (
                    <option
                      key={variant.id}
                      value={variant.id}
                      disabled={!variant.available}
                    >
                      {variant.title}
                    </option>
                  ))}
                </select>
              ) : null}
              <button
                type="submit"
                disabled={pending || !product.available}
                className="min-h-10 cursor-pointer rounded-full border border-brand-primary/30 px-3 text-sm font-semibold text-brand-primary transition-colors hover:border-brand-primary hover:bg-brand-secondary disabled:cursor-not-allowed disabled:opacity-45"
              >
                {t.shopUse}
              </button>
            </form>
          </li>
        ))}
      </ul>
    </details>
  );
}
