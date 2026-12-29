import type { Metadata } from "next";

import { button } from "@/components/ui";
import { Link } from "@/i18n/client";
import { fmt } from "@/i18n/define";
import { getI18n } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t.auth.checkTitle, robots: { index: false } };
}

export default async function CheckEmailPage({
  searchParams,
}: PageProps<"/[lang]/login/check-email">) {
  const { t } = await getI18n();
  const { email } = await searchParams;

  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-6 py-20 text-center">
      <h1 className="text-4xl">{t.auth.checkTitle}</h1>
      <p className="mt-4 text-brand-text-light">
        {typeof email === "string"
          ? fmt(t.auth.checkBodyTo, { email })
          : t.auth.checkBody}{" "}
        {t.auth.checkExpiry}
      </p>
      <p className="mt-8">
        <Link href="/login" className={button.link}>
          {t.auth.differentEmail}
        </Link>
      </p>
    </main>
  );
}
