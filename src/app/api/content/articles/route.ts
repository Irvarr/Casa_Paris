import { NextResponse } from "next/server";
import { asc } from "drizzle-orm";

import { getDb } from "@/db";
import { articles } from "@/db/schema";
import { isUniqueViolation } from "@/db/errors";
import { submitArticle } from "@/lib/articles/queries";
import { articleSubmissionSchema } from "@/lib/articles/schema";
import { readSubmission, refuseContentRequest } from "@/lib/content-api";

/** What already exists, so a content tool can avoid repeating a topic. */
export async function GET(request: Request) {
  const refused = refuseContentRequest(request);
  if (refused) return refused;
  const rows = await getDb()
    .select({
      locale: articles.locale,
      slug: articles.slug,
      translationKey: articles.translationKey,
      draft: articles.draft,
      live: articles.live,
      updatedAt: articles.updatedAt,
    })
    .from(articles)
    .orderBy(asc(articles.translationKey), asc(articles.locale));
  return NextResponse.json({
    articles: rows.map(({ draft, live, ...row }) => ({
      ...row,
      title: (draft as { title?: string }).title ?? null,
      isLive: live !== null,
    })),
  });
}

/** Saves a draft. Publishing is only possible in the admin. */
export async function POST(request: Request) {
  const refused = refuseContentRequest(request);
  if (refused) return refused;
  const body = await readSubmission(request, articleSubmissionSchema);
  if ("response" in body) return body.response;

  try {
    const { created } = await submitArticle(body.data, "api");
    return NextResponse.json(
      { status: "draft", locale: body.data.locale, slug: body.data.slug },
      { status: created ? 201 : 200 },
    );
  } catch (error) {
    if (!isUniqueViolation(error)) throw error;
    return NextResponse.json(
      {
        error: "conflict",
        message: "that translationKey already has a different slug in this language",
      },
      { status: 409 },
    );
  }
}
