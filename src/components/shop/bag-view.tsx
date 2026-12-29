"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

import { button, EmptyState, field } from "@/components/ui";
import { Link, useLocale, useMessages } from "@/i18n/client";
import { fmt } from "@/i18n/define";
import { formatMoney } from "@/i18n/format";
import { AnalyticsEvent } from "@/lib/analytics/events";
import { capture } from "@/lib/analytics/posthog-client";
import { priceBagAction, type PricedBag } from "@/lib/shop/actions";
import { MAX_QUANTITY, setBagQuantity, useBag } from "@/lib/shop/bag";

export function BagLink() {
  const t = useMessages("shop");
  const bag = useBag();
  const count = bag?.reduce((sum, line) => sum + line.quantity, 0) ?? 0;
  if (count === 0) return null;
  return (
    <Link href="/shop/bag" className={button.secondary}>
      {t.bagLink} ({count})
    </Link>
  );
}

export function BagView() {
  const t = useMessages("shop");
  const common = useMessages("common");
  const locale = useLocale();
  const bag = useBag();
  const [priced, setPriced] = useState<PricedBag | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!bag || bag.length === 0) return;
    let stale = false;
    priceBagAction(bag)
      .then((result) => {
        if (stale) return;
        setPriced(result);
        setFailed(false);
      })
      .catch(() => {
        if (!stale) setFailed(true);
      });
    return () => {
      stale = true;
    };
  }, [bag]);

  if (bag === null) return <p className="text-brand-text-light">{t.bagLoading}</p>;
  if (bag.length === 0) {
    return (
      <EmptyState>
        <p>{t.bagEmpty}</p>
        <Link href="/shop" className={`${button.primary} mt-5`}>
          {t.keepShopping}
        </Link>
      </EmptyState>
    );
  }
  if (failed) return <p role="alert">{t.bagError}</p>;
  if (!priced) return <p className="text-brand-text-light">{t.bagLoading}</p>;

  // Quantities come from the bag itself so a change shows before prices return.
  const lines = bag.flatMap((line) => {
    const known = priced.lines.find((row) => row.variantId === line.variantId);
    return known ? [{ ...known, quantity: line.quantity }] : [];
  });
  const subtotal = lines.reduce(
    (sum, line) => sum + (line.available ? line.priceCents * line.quantity : 0),
    0,
  );
  const upToDate =
    lines.length === bag.length &&
    priced.lines.length === bag.length &&
    bag.every((line, index) => priced.lines[index].quantity === line.quantity);

  return (
    <div>
      <ul className="divide-y divide-brand-border border-y border-brand-border">
        {lines.map((line) => (
          <li key={line.variantId} className="flex gap-4 py-5">
            <div className="relative h-28 w-22 shrink-0 overflow-hidden rounded-brand bg-brand-secondary">
              {line.image ? (
                <Image src={line.image} alt="" fill sizes="88px" className="object-cover" />
              ) : null}
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-semibold">
                {line.handle ? (
                  <Link
                    href={`/shop/products/${line.handle}`}
                    className="underline-offset-4 hover:underline"
                  >
                    {line.title}
                  </Link>
                ) : null}
              </p>
              {line.variantTitle ? (
                <p className="text-sm text-brand-text-light">{line.variantTitle}</p>
              ) : null}
              {line.available ? (
                <div className="mt-2 flex items-center gap-2">
                  <div className="w-20">
                    <input
                      type="number"
                      min={1}
                      max={MAX_QUANTITY}
                      aria-label={fmt(t.quantity, { title: line.title })}
                      value={line.quantity}
                      onChange={(event) => {
                        const next = event.target.valueAsNumber;
                        if (next >= 1) setBagQuantity(line.variantId, next);
                      }}
                      className={field}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => setBagQuantity(line.variantId, 0)}
                    className={button.quiet}
                  >
                    {common.remove}
                    <span className="sr-only"> {line.title}</span>
                  </button>
                </div>
              ) : (
                <div className="mt-2">
                  <p className="text-sm font-semibold text-brand-danger">
                    {t.unavailable}
                  </p>
                  <button
                    type="button"
                    onClick={() => setBagQuantity(line.variantId, 0)}
                    className={`${button.quiet} -ml-3`}
                  >
                    {common.remove}
                  </button>
                </div>
              )}
            </div>
            {line.available ? (
              <p className="font-semibold tabular-nums">
                {formatMoney(line.priceCents * line.quantity, locale, line.currency)}
              </p>
            ) : null}
          </li>
        ))}
      </ul>

      <div className="mt-6 flex items-baseline justify-between">
        <p className="text-lg">{t.subtotal}</p>
        <p className="font-heading text-3xl">
          {formatMoney(subtotal, locale, lines[0]?.currency)}
        </p>
      </div>
      <p className="mt-2 text-sm text-brand-text-light">{t.checkoutNote}</p>
      {priced.checkoutUrl && upToDate ? (
        <a
          href={priced.checkoutUrl}
          onClick={() =>
            capture(AnalyticsEvent.CheckoutStarted, { value_cents: subtotal })
          }
          className={`${button.accent} mt-5 w-full`}
        >
          {t.checkout}
        </a>
      ) : (
        <button type="button" disabled className={`${button.accent} mt-5 w-full`}>
          {t.checkout}
        </button>
      )}
    </div>
  );
}
