import { NextResponse } from "next/server";
import { z } from "zod";

import { articleSubmissionSchema } from "@/lib/articles/schema";
import { refuseContentRequest } from "@/lib/content-api";
import { sponsorships } from "@/lib/planning/sponsorships";
import { quizSubmissionSchema } from "@/lib/quiz/submit";

/** Everything a content tool needs to write something this site accepts. */
export async function GET(request: Request) {
  const refused = refuseContentRequest(request);
  if (refused) return refused;
  const toSchema = (schema: z.ZodType) => z.toJSONSchema(schema, { io: "input" });
  return NextResponse.json({
    article: toSchema(articleSubmissionSchema),
    quiz: toSchema(quizSubmissionSchema),
    sponsorshipKeys: [...new Set(sponsorships.map((row) => row.key))],
  });
}
