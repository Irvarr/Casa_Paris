import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { customAlphabet } from "nanoid";

/**
 * Token helpers.
 *
 * Two distinct kinds of token live in this app:
 *
 *  - **Secrets** (session cookies, magic links, invite links). Generated with
 *    CSPRNG bytes and stored only as a SHA-256 hash, so a database dump can't
 *    be replayed. Compared in constant time.
 *  - **Public ids** (`/r/[token]` result links, party slugs). Unguessable but
 *    not secret, and stored in the clear because we look rows up by them.
 */

/** URL-safe secret. 32 bytes ≈ 256 bits of entropy. */
export function generateSecretToken(bytes = 32): string {
  return randomBytes(bytes).toString("base64url");
}

export function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export function tokensMatch(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return timingSafeEqual(bufA, bufB);
}

/**
 * Public ids. Lowercase alphanumeric minus look-alike characters, so they
 * survive being read aloud or typed from a screenshot.
 */
const PUBLIC_ID_ALPHABET = "23456789abcdefghjkmnpqrstuvwxyz";

const nanoid = customAlphabet(PUBLIC_ID_ALPHABET, 12);

export function generatePublicToken(): string {
  return nanoid();
}

/** Slugify a party or quiz name. Falls back to a random id if nothing survives. */
export function slugify(input: string): string {
  const slug = input
    .normalize("NFD")
    // Strip the combining marks that NFD just split off (María -> Maria).
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);

  return slug || generatePublicToken();
}

/** Party slugs get a short suffix so two "maria-quinceanera" parties coexist. */
export function slugWithSuffix(input: string): string {
  return `${slugify(input)}-${customAlphabet(PUBLIC_ID_ALPHABET, 6)()}`;
}
