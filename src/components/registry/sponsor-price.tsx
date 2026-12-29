import type { Locale } from "@/i18n/config";
import { fmt } from "@/i18n/define";
import { formatMoney } from "@/i18n/format";
import type { Messages } from "@/i18n/messages";
import type { RegistryItemView } from "@/lib/registry/queries";

/** The price as one sponsor meets it: their share, when the cost is split. */
export function SponsorPrice({
  item,
  locale,
  t,
}: {
  item: RegistryItemView;
  locale: Locale;
  t: Messages["sponsor"];
}) {
  if (!item.priceCents) return null;
  if (item.kind === "in_person" && item.quantity > 1) {
    return (
      <>
        {fmt(t.shareLine, {
          amount: formatMoney(
            Math.ceil(item.priceCents / item.quantity / 100) * 100,
            locale,
            item.currency,
          ),
          count: item.quantity,
        })}
      </>
    );
  }
  return <>{formatMoney(item.priceCents, locale, item.currency)}</>;
}
