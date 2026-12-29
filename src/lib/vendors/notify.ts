import "server-only";

import { localePath, type Locale } from "@/i18n/config";
import { fmt } from "@/i18n/define";
import { getMessages } from "@/i18n/messages";
import { sendEmail } from "@/lib/email/resend";
import { renderEmail } from "@/lib/email/templates/layout";
import { absoluteUrl } from "@/lib/env";

/** Sent when an application is approved. */
export async function notifyVendorApproved(vendor: {
  name: string;
  slug: string;
  contactName: string;
  contactEmail: string;
  locale: Locale;
}): Promise<void> {
  if (!process.env.RESEND_API_KEY) return;
  const t = getMessages(vendor.locale).email;
  await sendEmail({
    to: vendor.contactEmail,
    subject: fmt(t.vendorLiveSubject, { name: vendor.name }),
    ...renderEmail({
      locale: vendor.locale,
      heading: fmt(t.vendorLiveSubject, { name: vendor.name }),
      blocks: [
        { kind: "text", text: fmt(t.hello, { name: vendor.contactName }) },
        { kind: "text", text: t.vendorLiveBody },
        {
          kind: "button",
          label: t.vendorLiveButton,
          url: absoluteUrl(localePath(vendor.locale, `/vendor/${vendor.slug}`)),
        },
      ],
    }),
  });
}
