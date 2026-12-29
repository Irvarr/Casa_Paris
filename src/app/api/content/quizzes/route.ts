import { NextResponse } from "next/server";

import { readSubmission, refuseContentRequest } from "@/lib/content-api";
import { quizSubmissionSchema, submitQuiz } from "@/lib/quiz/submit";

/** Saves a quiz as an unpublished version. Publishing happens in the admin. */
export async function POST(request: Request) {
  const refused = refuseContentRequest(request);
  if (refused) return refused;
  const body = await readSubmission(request, quizSubmissionSchema);
  if ("response" in body) return body.response;
  const { version } = await submitQuiz(body.data);
  return NextResponse.json(
    { status: "draft", slug: body.data.slug, version },
    { status: 201 },
  );
}
