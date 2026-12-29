import type { Locale } from "@/i18n/config";

/** Names, messages and event details come from users, so they're escaped. */
export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export type EmailBlock =
  | { kind: "text"; text: string }
  | { kind: "small"; text: string }
  | { kind: "quote"; text: string }
  | { kind: "details"; lines: string[] }
  | { kind: "button"; label: string; url: string };

/**
 * Builds an email's HTML and plain-text versions from the same blocks, so they
 * can't drift apart. Everything passed in is plain text and gets escaped here.
 *
 * Inline styles and a single column on purpose: this has to survive Gmail,
 * Outlook and iOS Mail.
 */
export function renderEmail({
  locale,
  heading,
  blocks,
}: {
  locale: Locale;
  heading: string;
  blocks: EmailBlock[];
}): { html: string; text: string } {
  const html = blocks
    .map((block) => {
      switch (block.kind) {
        case "text":
          return `<p style="margin:0 0 16px;">${escapeHtml(block.text)}</p>`;
        case "small":
          return `<p style="margin:0 0 16px;color:#55645d;font-size:14px;">${escapeHtml(block.text)}</p>`;
        case "quote":
          return `<blockquote style="margin:0 0 16px;padding:14px 18px;background:#fdeaf1;border-radius:10px;">${escapeHtml(block.text).replace(/\n/g, "<br />")}</blockquote>`;
        case "details":
          return `<div style="margin:0 0 16px;padding:14px 18px;background:#eaf3ee;border-radius:10px;">${block.lines
            .map((line) => `<p style="margin:3px 0;">${escapeHtml(line)}</p>`)
            .join("")}</div>`;
        case "button":
          return `<p style="margin:28px 0;"><a href="${escapeHtml(block.url)}" style="background:#17503f;color:#ffffff;padding:14px 28px;border-radius:999px;text-decoration:none;font-weight:bold;display:inline-block;">${escapeHtml(block.label)}</a></p>`;
      }
    })
    .join("\n");

  const text = [
    heading,
    ...blocks.map((block) =>
      block.kind === "button"
        ? `${block.label}: ${block.url}`
        : block.kind === "details"
          ? block.lines.join("\n")
          : block.text,
    ),
    "Casa Paris",
  ].join("\n\n");

  return {
    text,
    html: `<!doctype html>
<html lang="${locale}">
  <body style="margin:0;padding:0;background:#f8fbf9;">
    <div style="max-width:560px;margin:0 auto;padding:40px 24px;font-family:Helvetica,Arial,sans-serif;font-size:16px;color:#1c2723;line-height:1.6;">
      <h1 style="font-family:Didot,'Bodoni MT',Georgia,serif;font-size:30px;line-height:1.2;font-weight:600;margin:0 0 20px;color:#17503f;">${escapeHtml(heading)}</h1>
      ${html}
      <p style="border-top:1px solid #d9e4de;color:#55645d;font-size:13px;margin:36px 0 0;padding-top:16px;">Casa Paris</p>
    </div>
  </body>
</html>`,
  };
}
