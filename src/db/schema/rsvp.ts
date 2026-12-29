import { sql } from "drizzle-orm";
import {
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

import { inviteStatusEnum, rsvpStatusEnum } from "./enums";
import { parties } from "./party";
import { seatingTables } from "./seating";

/**
 * Guest list. Entirely separate from `courtMembers` — a court member who is
 * also a guest gets a row in each.
 */
export const guests = pgTable(
  "guests",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    partyId: uuid("party_id")
      .notNull()
      .references(() => parties.id, { onDelete: "cascade" }),
    fullName: text("full_name").notNull(),
    email: text("email"),
    phone: text("phone"),
    /**
     * Per-guest unguessable token. Identifies the guest without auth, and a
     * forwarded link cannot be used to answer for a different guest.
     */
    inviteToken: text("invite_token").notNull().unique(),
    maxPlusOnes: integer("max_plus_ones").notNull().default(0),
    rsvpStatus: rsvpStatusEnum("rsvp_status").notNull().default("pending"),
    plusOnesCount: integer("plus_ones_count").notNull().default(0),
    plusOneNames: jsonb("plus_one_names")
      .$type<string[]>()
      .notNull()
      .default(sql`'[]'::jsonb`),
    dietaryNotes: text("dietary_notes"),
    /** Free-text note from the guest to the couple/quinceañera. */
    message: text("message"),
    invitedAt: timestamp("invited_at", { withTimezone: true }),
    respondedAt: timestamp("responded_at", { withTimezone: true }),
    /** A guest and their plus-ones always sit together. */
    seatingTableId: uuid("seating_table_id").references(() => seatingTables.id, {
      onDelete: "set null",
    }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index("guests_party_id_idx").on(t.partyId),
    index("guests_rsvp_status_idx").on(t.partyId, t.rsvpStatus),
  ],
);

/**
 * Send log, one row per invite email. What makes "resend invite" and bounce
 * handling possible.
 */
export const guestInvites = pgTable(
  "guest_invites",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    guestId: uuid("guest_id")
      .notNull()
      .references(() => guests.id, { onDelete: "cascade" }),
    partyId: uuid("party_id")
      .notNull()
      .references(() => parties.id, { onDelete: "cascade" }),
    /** Correlates Resend webhook events back to this send. */
    resendMessageId: text("resend_message_id"),
    status: inviteStatusEnum("status").notNull().default("queued"),
    sentAt: timestamp("sent_at", { withTimezone: true }),
    deliveredAt: timestamp("delivered_at", { withTimezone: true }),
    error: text("error"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index("guest_invites_guest_id_idx").on(t.guestId),
    index("guest_invites_resend_message_id_idx").on(t.resendMessageId),
  ],
);
