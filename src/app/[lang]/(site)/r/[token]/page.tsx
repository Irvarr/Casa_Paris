import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { EmailCapture } from "@/components/quiz/email-capture";
import { OutcomeLinks } from "@/components/quiz/outcome-links";
import { ResultViewTracker } from "@/components/quiz/result-view-tracker";
import { ShareButton } from "@/components/quiz/share-button";
import { ProductGrid } from "@/components/shop/product-grid";
import { button, card } from "@/components/ui";
import { I18nProvider, Link } from "@/i18n/client";
import { localePath } from "@/i18n/config";
import { getI18n } from "@/i18n/server";
import { absoluteUrl } from "@/lib/env";
import { getResultByToken } from "@/lib/quiz/queries";
import { listProducts } from "@/lib/shop/queries";

/** Tokens are minted continuously, so there's nothing to pre-render. */
export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/r/[token]">): Promise<Metadata> {
  const { locale, t } = await getI18n();
  const { token } = await params;
  const result = await getResultByToken(token);
  if (!result) return { title: t.quiz.resultNotFound };

  const title = result.outcome.title;
  const description = result.outcome.description.slice(0, 200);

  return {
    title,
    description,
    // Thousands of near-identical personal results would dilute the quiz page.
    robots: { index: false, follow: true },
    openGraph: {
      title: `${title} · ${result.quizTitle}`,
      description,
      url: absoluteUrl(localePath(locale, `/r/${token}`)),
      images: [{ url: absoluteUrl(`/api/og/result/${token}`) }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} · ${result.quizTitle}`,
      description,
    },
  };
}

export default async function ResultPage({
  params,
}: PageProps<"/[lang]/r/[token]">) {
  const { locale, t } = await getI18n();
  const { token } = await params;
  const result = await getResultByToken(token);
  if (!result) notFound();

  const { outcome } = result;
  const matches = outcome.shopCollection
    ? await listProducts(locale, { collection: outcome.shopCollection, limit: 4 })
    : [];

  return (
    <main className="flex-1">
      <ResultViewTracker
        quizSlug={result.quizSlug}
        outcomeKey={outcome.key}
        resultToken={token}
      />

      {outcome.imageUrl ? (
        // eslint-disable-next-line @next/next/no-img-element -- outcome art is author-supplied from arbitrary hosts.
        <img
          src={outcome.imageUrl}
          alt=""
          className="h-[45vh] w-full object-cover"
        />
      ) : null}

      <div className="mx-auto max-w-2xl px-6 py-16 text-center">
        <p className="font-semibold text-brand-accent">{t.quiz.yourResult}</p>
        <h1 className="mt-3 text-4xl sm:text-5xl">{outcome.title}</h1>

        <div className={`${card} mt-8 text-left`}>
          <p className="leading-relaxed">{outcome.description}</p>
        </div>

        <I18nProvider locale={locale} messages={{ quiz: t.quiz }}>
          <div className="mt-8">
            <OutcomeLinks
              links={outcome.links}
              quizSlug={result.quizSlug}
              resultToken={token}
            />
          </div>

          <div className="mt-4 flex flex-wrap justify-center gap-3">
            <ShareButton
              quizSlug={result.quizSlug}
              resultTitle={outcome.title}
              url={absoluteUrl(localePath(locale, `/r/${token}`))}
            />
            <Link href={`/quizzes/${result.quizSlug}`} className={button.quiet}>
              {t.quiz.retake}
            </Link>
          </div>

          <div className="mt-12 text-left">
            <EmailCapture resultToken={token} alreadyCaptured={result.hasEmail} />
          </div>
        </I18nProvider>

        {matches.length > 0 ? (
          <section className="mt-14 text-left">
            <h2 className="mb-6 text-3xl">{t.shop.matchTitle}</h2>
            <ProductGrid products={matches} locale={locale} t={t.shop} />
            <p className="mt-6">
              <Link
                href={`/shop/collections/${outcome.shopCollection}`}
                className={button.link}
              >
                {t.shop.seeShop}
              </Link>
            </p>
          </section>
        ) : null}

        <p className="mt-12">
          <Link href="/quizzes" className={button.link}>
            {t.quiz.another}
          </Link>
        </p>
      </div>
    </main>
  );
}
