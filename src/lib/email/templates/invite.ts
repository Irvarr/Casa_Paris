import { layout } from "./layout";

interface InviteEmailInput {
  guestName: string;
  partyName: string;
  eventType: "wedding" | "quinceanera";
  eventDate: string | null;
  eventLocation: string | null;
  rsvpUrl: string;
}

function formatDate(value: string | null): string | null {
  if (!value) return null;
  return new Date(`${value}T00:00:00`).toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

export function inviteEmail(input: InviteEmailInput) {
  const occasion =
    input.eventType === "quinceanera" ? "quinceañera" : "wedding";
  const subject = `You're invited to ${input.partyName}`;
  const when = formatDate(input.eventDate);

  const details = [
    when ? `<p style="margin:4px 0;">${when}</p>` : "",
    input.eventLocation
      ? `<p style="margin:4px 0;">${input.eventLocation}</p>`
      : "",
  ].join("");

  const html = layout({
    heading: input.partyName,
    body: `
      <p>Hi ${input.guestName},</p>
      <p>You're invited to celebrate this ${occasion} with us.</p>
      ${details ? `<div style="margin:24px 0;padding:16px;background:#faf3ee;border-radius:4px;">${details}</div>` : ""}
      <p>Please let us know if you can make it:</p>
      <p style="margin:32px 0;">
        <a href="${input.rsvpUrl}" style="background:#c08a6b;color:#ffffff;padding:14px 28px;border-radius:4px;text-decoration:none;display:inline-block;">RSVP</a>
      </p>
      <p style="color:#7d6f68;font-size:14px;">This link is just for you — you can
      come back and change your answer any time.</p>
    `,
  });

  const text = [
    input.partyName,
    "",
    `Hi ${input.guestName},`,
    `You're invited to celebrate this ${occasion} with us.`,
    when ?? "",
    input.eventLocation ?? "",
    "",
    "RSVP here:",
    input.rsvpUrl,
  ]
    .filter(Boolean)
    .join("\n");

  return { subject, html, text };
}
