import "server-only";
import { NextResponse } from "next/server";
import { z } from "zod";

import { hasBearer } from "@/lib/cron";
import { serverEnv } from "@/lib/env";

const MAX_BYTES = 300_000;

/** Null when the request may proceed, otherwise the refusal to send back. */
export function refuseContentRequest(request: Request): NextResponse | null {
  if (hasBearer(request, serverEnv.contentApiToken)) return null;
  return NextResponse.json({ error: "unauthorized" }, { status: 401 });
}

/** Reads and validates a JSON body, with errors a content tool can act on. */
export async function readSubmission<T extends z.ZodType>(
  request: Request,
  schema: T,
): Promise<{ data: z.output<T> } | { response: NextResponse }> {
  const body = await request.text();
  if (body.length > MAX_BYTES) {
    return { response: NextResponse.json({ error: "too large" }, { status: 413 }) };
  }
  let json: unknown;
  try {
    json = JSON.parse(body);
  } catch {
    return { response: NextResponse.json({ error: "not valid JSON" }, { status: 400 }) };
  }
  const parsed = schema.safeParse(json);
  if (!parsed.success) {
    return {
      response: NextResponse.json(
        {
          error: "invalid",
          issues: parsed.error.issues.map((issue) => ({
            path: issue.path.join("."),
            message: issue.message,
          })),
        },
        { status: 422 },
      ),
    };
  }
  return { data: parsed.data };
}
