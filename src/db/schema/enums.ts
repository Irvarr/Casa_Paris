import { pgEnum } from "drizzle-orm/pg-core";

/** Wedding vs quinceañera. Drives role catalog, checklist template, and copy. */
export const eventTypeEnum = pgEnum("event_type", ["wedding", "quinceanera"]);

/** Quizzes are invisible to the public until explicitly published. */
export const quizStatusEnum = pgEnum("quiz_status", ["draft", "published"]);

export const rsvpStatusEnum = pgEnum("rsvp_status", [
  "pending",
  "yes",
  "no",
  "maybe",
]);

/** Mirrors the Resend delivery lifecycle we receive over webhooks. */
export const inviteStatusEnum = pgEnum("invite_status", [
  "queued",
  "sent",
  "delivered",
  "bounced",
  "complained",
  "failed",
]);

export const roleCategoryEnum = pgEnum("role_category", [
  "honor",
  "attendant",
  "sponsor",
  "officiant",
  "other",
]);

export const localeEnum = pgEnum("locale", ["en", "es"]);

/** How a sponsor fulfils an item: our store, someone else's, or in person. */
export const registryItemKindEnum = pgEnum("registry_item_kind", [
  "product",
  "link",
  "in_person",
]);

export const claimStatusEnum = pgEnum("claim_status", [
  "reserved",
  "confirmed",
  "purchased",
  "released",
  "expired",
]);

/** Nothing is public until someone approves it. */
export const vendorStatusEnum = pgEnum("vendor_status", [
  "pending",
  "approved",
  "rejected",
]);
