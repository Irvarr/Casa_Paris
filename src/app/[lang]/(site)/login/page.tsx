import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { LoginForm } from "@/components/auth/login-form";
import { I18nProvider } from "@/i18n/client";
import { localePath } from "@/i18n/config";
import { getI18n } from "@/i18n/server";
import { safeNextPath } from "@/lib/auth/next-path";
import { getSession } from "@/lib/auth/session";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t.auth.title, robots: { index: false } };
}

export default async function LoginPage({
  searchParams,
}: PageProps<"/[lang]/login">) {
  const { locale, t } = await getI18n();
  const { error, next } = await searchParams;
  const nextPath = safeNextPath(next);

  if (await getSession()) redirect(nextPath ?? localePath(locale, "/dashboard"));

  const message =
    error === "invalid" ? t.auth.invalid : error === "expired" ? t.auth.expired : null;

  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-6 py-20">
      <h1 className="text-4xl">{t.auth.title}</h1>
      <p className="mt-3 text-brand-text-light">{t.auth.intro}</p>
      <p className="mt-1 text-brand-text-light">{t.auth.newHere}</p>

      {message ? (
        <p
          role="alert"
          className="mt-6 rounded-brand bg-brand-blush p-4 text-sm text-brand-accent-strong"
        >
          {message}
        </p>
      ) : null}

      <div className="mt-8">
        <I18nProvider locale={locale} messages={{ auth: t.auth }}>
          <LoginForm next={nextPath} />
        </I18nProvider>
      </div>
    </main>
  );
}
