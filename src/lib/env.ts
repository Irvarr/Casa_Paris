/**
 * Environment access.
 *
 * Server values are read through getters so a missing variable throws at the
 * point of use rather than at import time — otherwise `next build` would fail
 * on any module that transitively imports this one.
 */

function required(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(
      `${name} is not set. Copy .env.example to .env.local and fill it in.`,
    );
  }
  return value;
}

export const serverEnv = {
  get databaseUrl() {
    return required("DATABASE_URL");
  },
  /** Signing key for session and magic-link tokens. */
  get authSecret() {
    return required("AUTH_SECRET");
  },
  get resendApiKey() {
    return required("RESEND_API_KEY");
  },
  get emailFrom() {
    return process.env.EMAIL_FROM ?? "Casa Paris <onboarding@resend.dev>";
  },
  /** Optional until the Resend webhook is wired up in M4. */
  get resendWebhookSecret() {
    return process.env.RESEND_WEBHOOK_SECRET;
  },
  /** Optional: unset means subscriber sync is a no-op. */
  get emailListProvider() {
    return process.env.EMAIL_LIST_PROVIDER;
  },
  get emailListApiKey() {
    return process.env.EMAIL_LIST_API_KEY;
  },
  get emailListId() {
    return process.env.EMAIL_LIST_ID;
  },
  /** e.g. "casa-paris.myshopify.com". Unset means the shop is off. */
  get shopifyDomain() {
    const raw = process.env.SHOPIFY_STORE_DOMAIN?.trim();
    return raw ? raw.replace(/^https?:\/\//, "").replace(/\/.*$/, "") : undefined;
  },
  get shopifyStorefrontToken() {
    return process.env.SHOPIFY_STOREFRONT_TOKEN || undefined;
  },
  get shopifyWebhookSecret() {
    return process.env.SHOPIFY_WEBHOOK_SECRET || undefined;
  },
  /** Protects scheduled jobs. Vercel Cron sends it as a bearer token. */
  get cronSecret() {
    return process.env.CRON_SECRET || undefined;
  },
  /** Lets a content tool submit drafts. Unset means the content API is off. */
  get contentApiToken() {
    return process.env.CONTENT_API_TOKEN || undefined;
  },
  /** Who may open /admin. Comma-separated; empty means nobody. */
  get adminEmails() {
    return (process.env.ADMIN_EMAILS ?? "")
      .split(",")
      .map((email) => email.trim().toLowerCase())
      .filter(Boolean);
  },
  get posthogKey() {
    return process.env.NEXT_PUBLIC_POSTHOG_KEY;
  },
};

/**
 * NEXT_PUBLIC_* values are inlined at build time, so they must be referenced as
 * static literals — no dynamic `process.env[name]` lookups here.
 */
export const publicEnv = {
  posthogKey: process.env.NEXT_PUBLIC_POSTHOG_KEY ?? "",
  posthogHost:
    process.env.NEXT_PUBLIC_POSTHOG_HOST ?? "https://us.i.posthog.com",
  appUrl: process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
} as const;

/** Absolute URL builder — used for magic links, invites, and OG tags. */
export function absoluteUrl(path: string): string {
  const base = publicEnv.appUrl.replace(/\/$/, "");
  return `${base}${path.startsWith("/") ? path : `/${path}`}`;
}
