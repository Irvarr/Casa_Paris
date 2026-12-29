const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Postgres raises an error on a malformed uuid, so ids from URLs are checked first. */
export function isUuid(value: unknown): value is string {
  return typeof value === "string" && UUID.test(value);
}
