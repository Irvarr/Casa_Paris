"use server";

import { isDatabaseConfigured } from "@/db";
import { errorText, getActionI18n } from "@/i18n/action";
import { fmt } from "@/i18n/define";
import { formatDate } from "@/i18n/format";
import { getMessages } from "@/i18n/messages";
import type { ActionState } from "@/lib/parties/actions";
import { sendEmail } from "@/lib/email/resend";
import { renderEmail } from "@/lib/email/templates/layout";
import { absoluteUrl, serverEnv } from "@/lib/env";
import { allowRequest } from "@/lib/rate-limit";

import { createInquiry, createVendor, markInquirySent } from "./queries";
import { inquirySchema, vendorApplicationSchema } from "./schema";

/** Hidden from people; bots fill in everything they find. */
const looksAutomated = (formData: FormData) => Boolean(formData.get("company_fax"));

export async function applyVendorAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const { locale, t } = await getActionI18n();
  if (looksAutomated(formData)) return { ok: true };

  const parsed = vendorApplicationSchema.safeParse({
    ...Object.fromEntries(formData),
    languages: formData.getAll("languages"),
    eventTypes: formData.getAll("eventTypes"),
  });
  if (!parsed.success) return { error: errorText(t, parsed.error.issues) };
  if (!isDatabaseConfigured()) return { error: t.errors.checkForm };
  if (!(await allowRequest("vendor-apply", { limit: 5, windowSeconds: 3600 }))) {
    return { error: t.errors.tooMany };
  }

  const vendor = await createVendor(parsed.data, locale);

  if (process.env.RESEND_API_KEY) {
    await Promise.all(
      serverEnv.adminEmails.map((to) =>
        sendEmail({
          to,
          subject: `New vendor application: ${vendor.name}`,
          ...renderEmail({
            locale: "en",
            heading: vendor.name,
            blocks: [
              { kind: "text", text: `${vendor.category} in ${vendor.city}, ${vendor.state}` },
              { kind: "quote", text: vendor.about },
              { kind: "button", label: "Review it", url: absoluteUrl("/admin/vendors") },
            ],
          }),
        }),
      ),
    );
  }
  return { ok: true };
}

export async function sendInquiryAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const { locale, t } = await getActionI18n();
  if (looksAutomated(formData)) return { ok: true };

  const parsed = inquirySchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: errorText(t, parsed.error.issues) };
  // Say so instead of pretending the message is on its way.
  if (!process.env.RESEND_API_KEY) return { error: t.errors.emailNotConfigured };
  if (!(await allowRequest("vendor-inquiry", { limit: 10, windowSeconds: 3600 }))) {
    return { error: t.errors.tooMany };
  }

  const input = parsed.data;
  const inquiry = await createInquiry(input, locale);
  if (!inquiry) return { error: t.errors.checkForm };

  const { vendor } = inquiry;
  const words = getMessages(vendor.locale);
  const result = await sendEmail({
    to: vendor.email,
    replyTo: input.email,
    subject: fmt(words.email.inquirySubject, { name: input.name }),
    ...renderEmail({
      locale: vendor.locale,
      heading: fmt(words.email.inquiryHeading, { name: input.name }),
      blocks: [
        { kind: "text", text: fmt(words.email.hello, { name: vendor.contactName }) },
        { kind: "quote", text: input.message },
        {
          kind: "details",
          lines: [
            words.common[input.eventType],
            ...(input.eventDate
              ? [formatDate(input.eventDate, vendor.locale, "full") ?? input.eventDate]
              : []),
            input.email,
            ...(input.phone ? [input.phone] : []),
          ],
        },
        { kind: "small", text: words.email.inquiryReply },
      ],
    }),
  });
  if (!result.ok) return { error: t.errors.emailSendFailed };

  await markInquirySent(inquiry.id);
  return { ok: true };
}
