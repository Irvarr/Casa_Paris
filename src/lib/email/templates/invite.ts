import type { Locale } from "@/i18n/config";
import { fmt } from "@/i18n/define";
import { formatDate } from "@/i18n/format";
import { getMessages } from "@/i18n/messages";

import { renderEmail, type EmailBlock } from "./layout";

interface InviteEmailInput {
  guestName: string;
  partyName: string;
  eventType: "wedding" | "quinceanera";
  eventDate: string | null;
  eventLocation: string | null;
  rsvpUrl: string;
  locale: Locale;
}

export function inviteEmail(input: InviteEmailInput) {
  const t = getMessages(input.locale).email;
  const details = [
    formatDate(input.eventDate, input.locale, "full"),
    input.eventLocation,
  ].filter((line): line is string => Boolean(line));

  const blocks: EmailBlock[] = [
    { kind: "text", text: fmt(t.hello, { name: input.guestName }) },
    {
      kind: "text",
      text: input.eventType === "quinceanera" ? t.inviteQuince : t.inviteWedding,
    },
    ...(details.length > 0
      ? [{ kind: "details" as const, lines: details }]
      : []),
    { kind: "text", text: t.inviteAsk },
    { kind: "button", label: t.inviteButton, url: input.rsvpUrl },
    { kind: "small", text: t.inviteFoot },
  ];

  return {
    subject: fmt(t.inviteSubject, { event: input.partyName }),
    ...renderEmail({ locale: input.locale, heading: input.partyName, blocks }),
  };
}
