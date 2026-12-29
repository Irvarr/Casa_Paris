import "server-only";

import { serverEnv } from "@/lib/env";
import { tokensMatch } from "@/lib/tokens";

/** True when a scheduled-job request carries `Authorization: Bearer CRON_SECRET`. */
export function hasBearer(request: Request, secret: string | undefined): boolean {
  const header = request.headers.get("authorization") ?? "";
  return Boolean(secret) && tokensMatch(header, `Bearer ${secret}`);
}

export function isCronRequest(request: Request): boolean {
  return hasBearer(request, serverEnv.cronSecret);
}
