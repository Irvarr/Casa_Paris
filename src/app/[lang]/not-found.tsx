import { button } from "@/components/ui";
import { Link } from "@/i18n/client";
import { getI18n } from "@/i18n/server";

export default async function NotFound() {
  const { t } = await getI18n();
  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col justify-center px-6 py-24 text-center">
      <h1 className="text-4xl">{t.common.notFoundTitle}</h1>
      <p className="mt-4 text-brand-text-light">{t.common.notFoundBody}</p>
      <p className="mt-8">
        <Link href="/" className={button.primary}>
          {t.common.goHome}
        </Link>
      </p>
    </main>
  );
}
