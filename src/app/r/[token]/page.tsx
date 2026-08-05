import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { EmailCapture } from "@/components/quiz/email-capture";
import { OutcomeLinks } from "@/components/quiz/outcome-links";
import { ShareButton } from "@/components/quiz/share-button";
import { ResultViewTracker } from "@/components/quiz/result-view-tracker";
import { absoluteUrl } from "@/lib/env";
import { getResultByToken } from "@/lib/quiz/queries";

/**
 * Shareable quiz result.
 *
 * The earlier engine kept results in sessionStorage, so a result URL was
 * meaningless to anyone but the person who took the quiz. Here the result is a
 * real, addressable, server-rendered page — which is what makes sharing and OG
 * previews work at all.
 *
 * Rendered on demand: tokens are minted continuously, so there's nothing to
 * pre-render.
 */
export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: PageProps<"/r/[token]">): Promise<Metadata> {
  const { token } = await params;
  const result = await getResultByToken(token);
  if (!result) return { title: "Result not found" };

  const title = result.outcome.title;
  const description = result.outcome.description.slice(0, 200);
  const url = absoluteUrl(`/r/${token}`);

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title: `${title} · ${result.quizTitle}`,
      description,
      url,
      images: [{ url: absoluteUrl(`/api/og/result/${token}`) }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} · ${result.quizTitle}`,
      description,
    },
  };
}

export default async function ResultPage({ params }: PageProps<"/r/[token]">) {
  const { token } = await params;
  const result = await getResultByToken(token);
  if (!result) notFound();

  const { outcome } = result;

  return (
    <main className="flex-1">
      <ResultViewTracker
        quizSlug={result.quizSlug}
        outcomeKey={outcome.key}
        resultToken={token}
      />

      {outcome.imageUrl ? (
        <div className="relative">
          {/* eslint-disable-next-line @next/next/no-img-element -- outcome art
              is author-supplied from arbitrary hosts. */}
          <img
            src={outcome.imageUrl}
            alt=""
            className="h-[45vh] w-full object-cover"
          />
          <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-b from-transparent to-brand-bg" />
        </div>
      ) : null}

      <div className="mx-auto max-w-2xl px-6 py-16 text-center">
        <p className="text-sm uppercase tracking-[0.2em] text-brand-text-light">
          Your result
        </p>
        <h1 className="mt-4 text-4xl leading-tight sm:text-5xl">
          {outcome.title}
        </h1>

        <div className="mt-8 rounded-brand border border-brand-border bg-brand-surface p-6 text-left">
          <p className="leading-relaxed">{outcome.description}</p>
        </div>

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
            url={absoluteUrl(`/r/${token}`)}
          />
          <Link
            href={`/quizzes/${result.quizSlug}`}
            className="rounded-brand px-6 py-3 text-brand-text-light transition-colors hover:text-brand-accent"
          >
            Retake the quiz
          </Link>
        </div>

        <div className="mt-12 text-left">
          <EmailCapture
            resultToken={token}
            alreadyCaptured={result.hasEmail}
          />
        </div>

        <p className="mt-12">
          <Link
            href="/quizzes"
            className="text-brand-accent underline underline-offset-4"
          >
            Try another quiz
          </Link>
        </p>
      </div>
    </main>
  );
}
