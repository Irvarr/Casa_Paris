const PRIVATE = /^(\/es)?\/(rsvp|registry|e|dashboard|admin|login\/confirm)(\/|$)/;

export function isPrivatePath(pathname: string): boolean {
  return PRIVATE.test(pathname);
}

/**
 * Removes anything from a URL that would let someone reading analytics open a
 * guest's invitation, a sponsor's gift, or an event page. Campaign tags stay.
 */
export function redactUrl(value: string): string {
  const [beforeHash] = value.split("#");
  const [path, query = ""] = beforeHash.split("?");

  const cleanPath = path
    .replace(/\/rsvp\/[^/]+/, "/rsvp/[token]")
    .replace(/\/registry\/claim\/[^/]+/, "/registry/claim/[token]")
    .replace(/\/registry\/(?!claim\/)[^/]+(\/[^/]+)?/, (_, item) =>
      item ? "/registry/[token]/[item]" : "/registry/[token]",
    )
    .replace(/\/e\/[^/]+/, "/e/[slug]")
    .replace(/\/parties\/[0-9a-f-]{36}/, "/parties/[id]");

  const kept = [...new URLSearchParams(query)].filter(([key]) => key.startsWith("utm_"));
  const search = new URLSearchParams(kept).toString();
  return search ? `${cleanPath}?${search}` : cleanPath;
}

interface AnalyticsEvent {
  event: string;
  properties: Record<string, unknown>;
  $set?: Record<string, unknown>;
  $set_once?: Record<string, unknown>;
}

/**
 * Runs on every event before it leaves the browser. What PostHog collects by
 * itself (page titles, the text people click) would name the person celebrated
 * and their guests, so private pages send none of it.
 */
export function scrubEvent<T extends AnalyticsEvent>(event: T, pathname: string): T | null {
  const current = event.properties.$pathname;
  const isPrivate =
    isPrivatePath(pathname) || (typeof current === "string" && isPrivatePath(current));
  if (isPrivate && event.event.startsWith("$")) return null;
  if (isPrivate) delete event.properties.title;

  for (const bag of [event.properties, event.$set, event.$set_once]) {
    for (const [key, value] of Object.entries(bag ?? {})) {
      if (typeof value !== "string" || !/url|referrer|pathname/.test(key)) continue;
      bag![key] = redactUrl(value);
    }
  }
  return event;
}
