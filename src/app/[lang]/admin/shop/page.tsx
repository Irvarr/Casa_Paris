import { SyncButton } from "@/components/admin/sync-button";
import { formatMoney } from "@/i18n/format";
import { shopOverview } from "@/lib/admin/queries";
import { requireAdmin } from "@/lib/admin/require";
import { serverEnv } from "@/lib/env";

const when = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "short" });

const statusLabel = {
  reserved: "On hold, not paid yet",
  confirmed: "Promised, outside the shop",
  purchased: "Paid",
  released: "Given back",
  expired: "Hold ran out",
} as const;

export default async function AdminShopPage() {
  await requireAdmin();
  const { catalog, unsorted, gifts } = await shopOverview();

  return (
    <>
      <h1 className="text-4xl">Shop and gifts</h1>

      <section className="mt-8">
        <h2 className="text-2xl">Catalog</h2>
        <p className="mt-2 mb-4 max-w-2xl text-brand-text-light">
          {serverEnv.shopifyDomain
            ? `${catalog.count} ${catalog.count === 1 ? "product" : "products"} on the site.${
                catalog.syncedAt ? ` Last copied ${when.format(catalog.syncedAt)} UTC.` : ""
              }`
            : "No Shopify store is connected yet. docs/LAUNCH.md has the steps."}
        </p>
        <SyncButton />
      </section>

      {unsorted.length > 0 ? (
        <section className="mt-12">
          <h2 className="text-2xl">Products no padrino will be shown</h2>
          <p className="mt-2 max-w-2xl text-brand-text-light">
            In Shopify, add these to a collection named after the sponsorship, such as
            padrinos-tiara, and they&apos;ll be suggested in registries.
          </p>
          <ul className="mt-3 list-disc pl-5">
            {unsorted.map((product) => (
              <li key={product.id}>{product.title}</li>
            ))}
          </ul>
        </section>
      ) : null}

      <section className="mt-12">
        <h2 className="text-2xl">Latest gifts</h2>
        {gifts.length === 0 ? (
          <p className="mt-2 text-brand-text-light">None yet.</p>
        ) : (
          <div role="region" aria-label="Latest gifts" tabIndex={0} className="mt-3 overflow-x-auto">
            <table className="w-full min-w-xl text-left">
              <thead>
                <tr className="border-b-2 border-brand-primary">
                  {["Gift", "Status", "Order", "Amount", "Updated"].map((heading) => (
                    <th key={heading} scope="col" className="py-2 pr-4 font-semibold">
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {gifts.map((gift) => (
                  <tr key={gift.id} className="border-b border-brand-border">
                    <td className="py-2.5 pr-4">{gift.item}</td>
                    <td className="py-2.5 pr-4">
                      {statusLabel[gift.status]}
                      {gift.isDuplicate ? (
                        <span className="block text-sm font-semibold text-brand-danger">
                          Bought twice. Offer a refund.
                        </span>
                      ) : (gift.paidUnits ?? 0) > gift.quantity ? (
                        <span className="block text-sm font-semibold text-brand-danger">
                          Paid for {gift.paidUnits}, needed {gift.quantity}. Offer a refund.
                        </span>
                      ) : null}
                    </td>
                    <td className="py-2.5 pr-4">{gift.orderName ?? ""}</td>
                    <td className="py-2.5 pr-4 tabular-nums">
                      {gift.amountCents === null ? "" : formatMoney(gift.amountCents, "en")}
                    </td>
                    <td className="py-2.5 text-sm whitespace-nowrap text-brand-text-light">
                      {when.format(gift.updatedAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
