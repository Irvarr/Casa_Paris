/**
 * Shared email shell.
 *
 * Inline styles and a table-free single column on purpose — email clients are
 * not browsers, and this needs to survive Gmail, Outlook, and iOS Mail.
 */
export function layout({
  heading,
  body,
}: {
  heading: string;
  body: string;
}): string {
  return `<!doctype html>
<html lang="en">
  <body style="margin:0;padding:0;background:#fdf8f5;">
    <div style="max-width:560px;margin:0 auto;padding:40px 24px;font-family:Helvetica,Arial,sans-serif;color:#2b2320;line-height:1.6;">
      <p style="font-size:12px;letter-spacing:3px;text-transform:uppercase;color:#7d6f68;margin:0 0 24px;">Casa Paris</p>
      <h1 style="font-family:Georgia,'Times New Roman',serif;font-size:28px;font-weight:600;margin:0 0 16px;">${heading}</h1>
      ${body}
      <hr style="border:none;border-top:1px solid #ebdfd6;margin:40px 0 16px;" />
      <p style="color:#7d6f68;font-size:12px;margin:0;">Casa Paris</p>
    </div>
  </body>
</html>`;
}
