"use client";

import { useState } from "react";

import { button, field, Field } from "@/components/ui";
import { Link, useLocale, useMessages } from "@/i18n/client";
import { localePath } from "@/i18n/config";
import { formatMoney } from "@/i18n/format";
import { AnalyticsEvent } from "@/lib/analytics/events";
import { capture } from "@/lib/analytics/posthog-client";
import { addToBag } from "@/lib/shop/bag";
import type { ProductDetail } from "@/lib/shop/queries";

export function BuyBox({
  product,
}: {
  product: Pick<ProductDetail, "handle" | "variants" | "currency">;
}) {
  const t = useMessages("shop");
  const locale = useLocale();
  const { variants } = product;
  const [variantId, setVariantId] = useState(
    (variants.find((v) => v.available) ?? variants[0])?.id ?? "",
  );
  const [added, setAdded] = useState(false);
  const variant = variants.find((v) => v.id === variantId);
  if (!variant) return null;

  const registryPath = localePath(
    locale,
    `/dashboard/add-gift?product=${product.handle}&variant=${variant.id}`,
  );

  return (
    <div>
      <p className="font-heading text-3xl">
        {formatMoney(variant.priceCents, locale, product.currency)}
      </p>

      {variants.length > 1 ? (
        <div className="mt-6 max-w-sm">
          <Field id="variant" label={t.option}>
            <select
              id="variant"
              value={variantId}
              onChange={(event) => {
                setVariantId(event.target.value);
                setAdded(false);
              }}
              className={field}
            >
              {variants.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.title}
                  {v.available ? "" : ` (${t.soldOut})`}
                </option>
              ))}
            </select>
          </Field>
        </div>
      ) : null}

      <div className="mt-6 flex max-w-sm flex-col gap-3">
        <button
          type="button"
          disabled={!variant.available}
          onClick={() => {
            addToBag(variant.id);
            setAdded(true);
            capture(AnalyticsEvent.BagAdded, {
              product_handle: product.handle,
              value_cents: variant.priceCents,
            });
          }}
          className={button.accent}
        >
          {variant.available ? t.addToBag : t.soldOut}
        </button>
        <a
          href={`${localePath(locale, "/login")}?next=${encodeURIComponent(registryPath)}`}
          rel="nofollow"
          className={button.secondary}
        >
          {t.addToRegistry}
        </a>
        <p className="text-sm text-brand-text-light">{t.addToRegistryHint}</p>
      </div>

      <p role="status" className="mt-4 min-h-7 font-semibold text-brand-success">
        {added ? (
          <>
            {t.added}.{" "}
            <Link href="/shop/bag" className={button.link}>
              {t.viewBag}
            </Link>
          </>
        ) : null}
      </p>
    </div>
  );
}
