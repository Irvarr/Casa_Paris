const PRIVATE = /^(\/es)?\/(rsvp|registry|e|dashboard|admin|auth)(\/|$)/;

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
