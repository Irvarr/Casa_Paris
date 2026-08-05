import "server-only";

import { serverEnv } from "@/lib/env";

/**
 * Marketing-list sync.
 *
 * Subscribers are always written to Postgres first — that is the system of
 * record. Pushing them to an ESP is a secondary, best-effort step behind this
 * interface, so choosing Klaviyo vs Mailchimp later is one new adapter file and
 * an env var, not a change to any caller.
 */

export interface SubscriberPayload {
  email: string;
  tags?: string[];
  /** Arbitrary attributes, e.g. quiz slug and resulting archetype. */
  properties?: Record<string, string | number | boolean>;
}

export type SyncResult =
  | { ok: true; providerContactId: string | null; provider: string }
  | { ok: false; error: string };

export interface EmailListProvider {
  readonly name: string;
  upsert(subscriber: SubscriberPayload): Promise<SyncResult>;
}

/** Used when EMAIL_LIST_PROVIDER is unset: succeeds, syncs nothing. */
const noopProvider: EmailListProvider = {
  name: "noop",
  async upsert() {
    return { ok: true, providerContactId: null, provider: "noop" };
  },
};

export function getEmailListProvider(): EmailListProvider {
  switch (serverEnv.emailListProvider) {
    // Adapters land here in a later pass — e.g.:
    // case "klaviyo": return klaviyoProvider();
    default:
      return noopProvider;
  }
}

export function isListSyncConfigured(): boolean {
  return Boolean(serverEnv.emailListProvider && serverEnv.emailListApiKey);
}
