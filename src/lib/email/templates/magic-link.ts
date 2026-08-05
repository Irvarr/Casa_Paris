import { layout } from "./layout";

export function magicLinkEmail(url: string) {
  const subject = "Your Casa Paris sign-in link";

  const html = layout({
    heading: "Sign in to Casa Paris",
    body: `
      <p>Tap the button below to sign in. This link works once and expires in
      15 minutes.</p>
      <p style="margin:32px 0;">
        <a href="${url}" style="background:#c08a6b;color:#ffffff;padding:14px 28px;border-radius:4px;text-decoration:none;display:inline-block;">Sign in</a>
      </p>
      <p style="color:#7d6f68;font-size:14px;">If you didn't ask to sign in,
      you can ignore this email — nothing will happen.</p>
    `,
  });

  const text = [
    "Sign in to Casa Paris",
    "",
    "Open this link to sign in. It works once and expires in 15 minutes:",
    url,
    "",
    "If you didn't ask to sign in, you can ignore this email.",
  ].join("\n");

  return { subject, html, text };
}
