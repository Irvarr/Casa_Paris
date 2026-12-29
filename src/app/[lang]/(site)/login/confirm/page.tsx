import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { z } from "zod";

import { button } from "@/components/ui";
import { localePath } from "@/i18n/config";
import { fmt } from "@/i18n/define";
import { getI18n } from "@/i18n/server";
import { confirmLoginAction } from "@/lib/auth/actions";
import { safeNextPath } from "@/lib/auth/next-path";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t.auth.title, robots: { index: false } };
}

const linkSchema = z.object({ token: z.string().min(1), email: z.email() });

/**
 * Where a sign-in link lands. Signing in takes a click, so an inbox scanner
 * can't use the link up, and nobody ends up in an account they didn't expect.
 */
export default async function ConfirmLoginPage({
  searchParams,
}: PageProps<"/[lang]/login/confirm">) {
  const { locale, t } = await getI18n();
  const query = await searchParams;
  const link = linkSchema.safeParse(query);
  if (!link.success) redirect(localePath(locale, "/login?error=invalid"));
  const next = safeNextPath(query.next);

  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-6 py-20">
      <h1 className="text-4xl">{t.auth.confirmTitle}</h1>
      <p className="mt-3 break-words text-brand-text-light">
        {fmt(t.auth.confirmBody, { email: link.data.email })}
      </p>
      <form action={confirmLoginAction} className="mt-8">
        <input type="hidden" name="token" value={link.data.token} />
        <input type="hidden" name="email" value={link.data.email} />
        {next ? <input type="hidden" name="next" value={next} /> : null}
        <button type="submit" className={button.primary}>
          {t.auth.confirmSubmit}
        </button>
      </form>
    </main>
  );
}
