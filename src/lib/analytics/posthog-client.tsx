"use client";

import posthog from "posthog-js";
import { PostHogProvider as BasePostHogProvider } from "posthog-js/react";
import { useEffect, type ReactNode } from "react";

import { publicEnv } from "@/lib/env";
import { isPrivatePath, redactUrl } from "./redact";
import type { AnalyticsEventName, QuizEventProperties } from "./events";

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
      before_send: (event) => {
        if (!event) return null;
        // Autocapture records the text people click, which on these pages is
        // guests' names.
        if (event.event === "$autocapture" && isPrivatePath(location.pathname)) {
          return null;
        }
        for (const [key, value] of Object.entries(event.properties)) {
          if (typeof value !== "string" || !/url|referrer|pathname/.test(key)) continue;
          event.properties[key] = redactUrl(value);
        }
        return event;
      },
    });
  }, []);

  if (!publicEnv.posthogKey) return <>{children}</>;

  return <BasePostHogProvider client={posthog}>{children}</BasePostHogProvider>;
}

/** Fire-and-forget event capture. Safe to call when PostHog is disabled. */
export function capture(
  event: AnalyticsEventName,
  properties?: QuizEventProperties,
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
