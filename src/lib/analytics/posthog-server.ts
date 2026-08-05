import "server-only";
import { PostHog } from "posthog-node";

import { publicEnv } from "@/lib/env";
import type { AnalyticsEventName, QuizEventProperties } from "./events";

let cached: PostHog | null = null;

function client(): PostHog | null {
  if (!publicEnv.posthogKey) return null;
  if (!cached) {
    cached = new PostHog(publicEnv.posthogKey, {
      host: publicEnv.posthogHost,
      flushAt: 1,
      flushInterval: 0,
    });
  }
  return cached;
}

/**
 * Server-side capture for events that must not depend on the browser — most
 * importantly `quiz_completed`, which fires in the route handler that persists
 * the response so an ad blocker can't silently drop the conversion.
 */
export async function captureServer(
  distinctId: string,
  event: AnalyticsEventName,
  properties?: QuizEventProperties,
): Promise<void> {
  const posthog = client();
  if (!posthog) return;

  posthog.capture({ distinctId, event, properties });
  await posthog.flush().catch(() => {
    // Analytics must never fail the request that triggered it.
  });
}
