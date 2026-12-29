import type { Metadata } from "next";

import { BagView } from "@/components/shop/bag-view";
import { getI18n } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t.shop.bagTitle, robots: { index: false } };
}

export default async function BagPage() {
  const { t } = await getI18n();
  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="text-4xl">{t.shop.bagTitle}</h1>
      <div className="mt-8">
        <BagView />
      </div>
    </div>
  );
}
