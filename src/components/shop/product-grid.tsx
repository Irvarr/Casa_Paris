import Image from "next/image";

import { Link } from "@/i18n/client";
import type { Locale } from "@/i18n/config";
import { fmt } from "@/i18n/define";
import type { Messages } from "@/i18n/messages";
import { formatMoney } from "@/i18n/format";
import type { ProductCard } from "@/lib/shop/queries";

export function ProductGrid({
  products,
  locale,
  t,
}: {
  products: ProductCard[];
  locale: Locale;
  t: Messages["shop"];
}) {
  return (
    <ul className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-4">
      {products.map((product, index) => {
        const price = formatMoney(product.priceCents, locale, product.currency);
        return (
          <li key={product.id}>
            <Link href={`/shop/products/${product.handle}`} className="group block">
              <div className="relative aspect-[4/5] overflow-hidden rounded-brand bg-brand-secondary">
                {product.image ? (
                  <Image
                    src={product.image}
                    alt={product.imageAlt}
                    fill
                    sizes="(min-width: 1024px) 280px, (min-width: 768px) 33vw, 50vw"
                    // The first row is what the visitor sees while it loads.
                    loading={index < 4 ? "eager" : "lazy"}
                    className="object-cover"
                  />
                ) : null}
              </div>
              <h3 className="mt-3">
                <span className="font-body underline-offset-4 group-hover:underline">
                  {product.title}
                </span>
              </h3>
              <p className="text-brand-text-light">
                {!product.available
                  ? t.soldOut
                  : product.hasPriceRange
                    ? fmt(t.from, { price })
                    : price}
              </p>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
