import { button } from "@/components/ui";
import { FeaturedTag } from "@/components/vendors/vendor-list";
import { Link } from "@/i18n/client";
import { getMessages } from "@/i18n/messages";
import {
  approveVendorAction,
  hideVendorAction,
  toggleFeaturedAction,
} from "@/lib/admin/actions";
import { listAllVendors, type AdminVendor } from "@/lib/admin/queries";
import { requireAdmin } from "@/lib/admin/require";

const t = getMessages("en").vendors;

function VendorAction({
  action,
  id,
  label,
  style = button.quiet,
}: {
  action: (data: FormData) => Promise<void>;
  id: string;
  label: string;
  style?: string;
}) {
  return (
    <form action={action}>
      <input type="hidden" name="id" value={id} />
      <button type="submit" className={style}>
        {label}
      </button>
    </form>
  );
}

function VendorRow({ vendor }: { vendor: AdminVendor }) {
  const { status } = vendor;
  return (
    <li className="border-b border-brand-border py-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h3 className="text-xl">{vendor.name}</h3>
          <p className="text-brand-text-light">
            {(t.categories as Record<string, string>)[vendor.category]} · {vendor.city},{" "}
            {vendor.state}
          </p>
          {vendor.featured ? (
            <p className="mt-2">
              <FeaturedTag t={t} />
            </p>
          ) : null}
        </div>
        <div className="flex flex-wrap items-center gap-1">
          {status === "approved" ? (
            <>
              <Link href={`/vendor/${vendor.slug}`} className={button.quiet}>
                View
              </Link>
              <VendorAction
                action={toggleFeaturedAction}
                id={vendor.id}
                label={vendor.featured ? "Stop featuring" : "Feature (paid)"}
              />
              <VendorAction action={hideVendorAction} id={vendor.id} label="Take down" />
            </>
          ) : (
            <>
              {status === "pending" ? (
                <VendorAction action={hideVendorAction} id={vendor.id} label="Decline" />
              ) : null}
              <VendorAction
                action={approveVendorAction}
                id={vendor.id}
                label="Approve and publish"
                style={button.primary}
              />
            </>
          )}
        </div>
      </div>
      <p className="mt-3 max-w-prose whitespace-pre-line">{vendor.about}</p>
      <p className="mt-3 text-sm text-brand-text-light">
        {[
          vendor.contactName,
          vendor.contactEmail,
          vendor.phone,
          vendor.instagram && `@${vendor.instagram}`,
        ]
          .filter(Boolean)
          .join(" · ")}
        {vendor.website ? (
          <>
            {" · "}
            <a href={vendor.website} target="_blank" rel="noopener nofollow" className="underline">
              {vendor.website}
            </a>
          </>
        ) : null}
      </p>
      {status === "approved" ? (
        <p className="mt-1 text-sm text-brand-text-light">
          {vendor.inquiries} {vendor.inquiries === 1 ? "message" : "messages"} from families
        </p>
      ) : null}
    </li>
  );
}

export default async function AdminVendorsPage() {
  await requireAdmin();
  const vendors = await listAllVendors();
  const groups = [
    { title: "Waiting for review", status: "pending" },
    { title: "On the site", status: "approved" },
    { title: "Not listed", status: "rejected" },
  ] as const;

  return (
    <>
      <h1 className="text-4xl">Vendors</h1>
      <p className="mt-3 max-w-2xl text-brand-text-light">
        Call or look them up before you approve. Approving publishes the listing and emails
        them the link. Turn on Feature only after they&apos;ve paid you.
      </p>
      {vendors.length === 0 ? (
        <p className="mt-10">
          No applications yet. Send vendors to{" "}
          <Link href="/vendors/apply" className={button.link}>
            the application page
          </Link>
          .
        </p>
      ) : null}
      {groups.map(({ title, status }) => {
        const rows = vendors.filter((vendor) => vendor.status === status);
        return rows.length > 0 ? (
          <section key={status} className="mt-12">
            <h2 className="text-2xl text-brand-primary">{title}</h2>
            <ul className="mt-3 border-t border-brand-border">
              {rows.map((vendor) => (
                <VendorRow key={vendor.id} vendor={vendor} />
              ))}
            </ul>
          </section>
        ) : null;
      })}
    </>
  );
}
