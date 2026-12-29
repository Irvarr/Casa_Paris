/**
 * Accepts only a path on this site, so a crafted sign-in link can't send
 * someone to another domain after they log in.
 */
export function safeNextPath(value: unknown): string | null {
  if (typeof value !== "string" || value.length > 300) return null;
  if (!/^\/(?![/\\])[\w\-./?=&%#[\]]*$/.test(value)) return null;
  return value;
}
