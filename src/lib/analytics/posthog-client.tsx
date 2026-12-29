"use client";

import posthog from "posthog-js";
import { PostHogProvider as BasePostHogProvider } from "posthog-js/react";
import { useEffect, type ReactNode } from "react";

import { publicEnv } from "@/lib/env";
import { scrubEvent } from "./redact";
import type { AnalyticsEventName, EventProperties } from "./events";

/**
 * Client-side PostHog. Everything here no-ops when NEXT_PUBLIC_POSTHOG_KEY is
 * unset, so local development and CI neither emit events nor throw.
 */
export function PostHogProvider({ children }: { children: ReactNode }) {
  useEffect(() => {
    if (!publicEnv.posthogKey || posthog.__loaded) return;

    posthog.init(publicEnv.posthogKey, {
      api_host: publicEnv.posthogHost,
      capture_pageview: true,
      capture_pageleave: true,
      person_profiles: "identified_only",
      disable_session_recording: true,
      before_send: (event) => event && scrubEvent(event, location.pathname),
    });
  }, []);

  if (!publicEnv.posthogKey) return <>{children}</>;

  return <BasePostHogProvider client={posthog}>{children}</BasePostHogProvider>;
}

/** Fire-and-forget event capture. Safe to call when PostHog is disabled. */
export function capture(
  event: AnalyticsEventName,
  properties?: EventProperties,
): void {
  if (!publicEnv.posthogKey) return;
  posthog.capture(event, properties);
}

/** The id to persist on a quiz response so funnels stitch together. */
export function distinctId(): string | undefined {
  if (!publicEnv.posthogKey) return undefined;
  try {
    return posthog.get_distinct_id();
  } catch {
    return undefined;
  }
}
