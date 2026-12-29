import type { Locale } from "@/i18n/config";
import { getMessages } from "@/i18n/messages";

import { renderEmail } from "./layout";

export function magicLinkEmail(url: string, locale: Locale) {
  const t = getMessages(locale).email;
  return {
    subject: t.signInSubject,
    ...renderEmail({
      locale,
      heading: t.signInHeading,
      blocks: [
        { kind: "text", text: t.signInBody },
        { kind: "button", label: t.signInButton, url },
        { kind: "small", text: t.signInIgnore },
      ],
    }),
  };
}
