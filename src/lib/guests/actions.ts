"use server";

import { and, eq, isNotNull } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

import { getDb } from "@/db";
import { guestInvites, guests } from "@/db/schema";
import { getSession } from "@/lib/auth/session";
import { inviteEmail } from "@/lib/email/templates/invite";
import { sendEmail } from "@/lib/email/resend";
import { absoluteUrl } from "@/lib/env";
import type { ActionState } from "@/lib/parties/actions";
import { getOwnedParty } from "@/lib/parties/queries";
import { generateSecretToken } from "@/lib/tokens";

import { parseGuestCsv } from "./csv";

async function requireOwnedParty(partyId: string) {
  const session = await getSession();
  if (!session) redirect("/login");

  const party = await getOwnedParty(partyId, session.id);
  if (!party) redirect("/dashboard");
  return party;
}

export interface GuestActionState extends ActionState {
  imported?: number;
  skipped?: number;
  sent?: number;
  failed?: number;
}

function success(extra: Partial<GuestActionState> = {}): GuestActionState {
  return { ok: true, at: Date.now(), ...extra };
}

const guestSchema = z.object({
  fullName: z.string().trim().min(1, "A name is required.").max(120),
  email: z.union([z.email(), z.literal("")]).optional(),
  phone: z.string().trim().max(40).optional(),
  maxPlusOnes: z.coerce.number().int().min(0).max(20).default(0),
});

export async function addGuestAction(
  _prev: GuestActionState,
  formData: FormData,
): Promise<GuestActionState> {
  const partyId = String(formData.get("partyId") ?? "");
  const party = await requireOwnedParty(partyId);

  const parsed = guestSchema.safeParse({
    fullName: formData.get("fullName"),
    email: formData.get("email") ?? "",
    phone: formData.get("phone") ?? "",
    maxPlusOnes: formData.get("maxPlusOnes") ?? 0,
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Check the form." };
  }

  await getDb()
    .insert(guests)
    .values({
      partyId: party.id,
      fullName: parsed.data.fullName,
      email: parsed.data.email ? parsed.data.email.toLowerCase() : null,
      phone: parsed.data.phone || null,
      maxPlusOnes: parsed.data.maxPlusOnes,
      inviteToken: generateSecretToken(16),
    });

  revalidatePath(`/dashboard/parties/${party.id}/guests`);
  return success();
}

export async function updateGuestAction(
  _prev: GuestActionState,
  formData: FormData,
): Promise<GuestActionState> {
  const partyId = String(formData.get("partyId") ?? "");
  const guestId = String(formData.get("guestId") ?? "");
  const party = await requireOwnedParty(partyId);

  const parsed = guestSchema.safeParse({
    fullName: formData.get("fullName"),
    email: formData.get("email") ?? "",
    phone: formData.get("phone") ?? "",
    maxPlusOnes: formData.get("maxPlusOnes") ?? 0,
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Check the form." };
  }

  await getDb()
    .update(guests)
    .set({
      fullName: parsed.data.fullName,
      email: parsed.data.email ? parsed.data.email.toLowerCase() : null,
      phone: parsed.data.phone || null,
      maxPlusOnes: parsed.data.maxPlusOnes,
      updatedAt: new Date(),
    })
    .where(and(eq(guests.id, guestId), eq(guests.partyId, party.id)));

  revalidatePath(`/dashboard/parties/${party.id}/guests`);
  return success();
}

export async function removeGuestAction(formData: FormData): Promise<void> {
  const partyId = String(formData.get("partyId") ?? "");
  const guestId = String(formData.get("guestId") ?? "");
  const party = await requireOwnedParty(partyId);

  await getDb()
    .delete(guests)
    .where(and(eq(guests.id, guestId), eq(guests.partyId, party.id)));

  revalidatePath(`/dashboard/parties/${party.id}/guests`);
}

/**
 * Bulk import. Existing guests are matched on email and updated rather than
 * duplicated, so re-importing a corrected spreadsheet is safe.
 */
export async function importGuestsAction(
  _prev: GuestActionState,
  formData: FormData,
): Promise<GuestActionState> {
  const partyId = String(formData.get("partyId") ?? "");
  const party = await requireOwnedParty(partyId);

  const raw = String(formData.get("csv") ?? "");
  if (!raw.trim()) return { error: "Paste a guest list first." };

  const { guests: parsed, skipped } = parseGuestCsv(raw);
  if (parsed.length === 0) {
    return { error: "No guests found. Check the format and try again." };
  }

  const db = getDb();
  const existing = await db
    .select({ id: guests.id, email: guests.email })
    .from(guests)
    .where(and(eq(guests.partyId, party.id), isNotNull(guests.email)));

  const byEmail = new Map(
    existing.filter((g) => g.email).map((g) => [g.email as string, g.id]),
  );

  let imported = 0;

  for (const guest of parsed) {
    const existingId = guest.email ? byEmail.get(guest.email) : undefined;

    if (existingId) {
      await db
        .update(guests)
        .set({
          fullName: guest.fullName,
          phone: guest.phone,
          maxPlusOnes: guest.maxPlusOnes,
          updatedAt: new Date(),
        })
        .where(and(eq(guests.id, existingId), eq(guests.partyId, party.id)));
    } else {
      await db.insert(guests).values({
        partyId: party.id,
        fullName: guest.fullName,
        email: guest.email,
        phone: guest.phone,
        maxPlusOnes: guest.maxPlusOnes,
        inviteToken: generateSecretToken(16),
      });
    }

    imported += 1;
  }

  revalidatePath(`/dashboard/parties/${party.id}/guests`);
  return success({ imported, skipped: skipped.length });
}

async function sendInviteTo(
  party: {
    id: string;
    name: string;
    eventType: "wedding" | "quinceanera";
    eventDate: string | null;
    eventLocation: string | null;
  },
  guest: { id: string; fullName: string; email: string; inviteToken: string },
): Promise<boolean> {
  const db = getDb();
  const { subject, html, text } = inviteEmail({
    guestName: guest.fullName,
    partyName: party.name,
    eventType: party.eventType,
    eventDate: party.eventDate,
    eventLocation: party.eventLocation,
    rsvpUrl: absoluteUrl(`/rsvp/${guest.inviteToken}`),
  });

  const result = await sendEmail({ to: guest.email, subject, html, text });

  // One row per send attempt — this log is what makes resend and bounce
  // handling possible, and what the Resend webhook correlates against.
  await db.insert(guestInvites).values({
    guestId: guest.id,
    partyId: party.id,
    resendMessageId: result.ok ? result.messageId : null,
    status: result.ok ? "sent" : "failed",
    sentAt: result.ok ? new Date() : null,
    error: result.ok ? null : result.error,
  });

  if (result.ok) {
    await db
      .update(guests)
      .set({ invitedAt: new Date() })
      .where(eq(guests.id, guest.id));
  }

  return result.ok;
}

export async function sendInvitesAction(
  _prev: GuestActionState,
  formData: FormData,
): Promise<GuestActionState> {
  const partyId = String(formData.get("partyId") ?? "");
  const guestId = formData.get("guestId");
  const party = await requireOwnedParty(partyId);

  if (!process.env.RESEND_API_KEY) {
    return {
      error:
        "Email isn't configured yet. Add RESEND_API_KEY to send invitations.",
    };
  }

  const db = getDb();
  const conditions = guestId
    ? and(eq(guests.partyId, party.id), eq(guests.id, String(guestId)))
    : and(eq(guests.partyId, party.id), isNotNull(guests.email));

  const recipients = await db
    .select({
      id: guests.id,
      fullName: guests.fullName,
      email: guests.email,
      inviteToken: guests.inviteToken,
      invitedAt: guests.invitedAt,
    })
    .from(guests)
    .where(conditions);

  const sendable = recipients.filter(
    // Re-sending to one guest is explicit; "send all" skips anyone already
    // invited so it can't spam the list on a second click.
    (guest) => guest.email && (guestId ? true : !guest.invitedAt),
  );

  if (sendable.length === 0) {
    return { error: "No one left to invite. Add an email address first." };
  }

  let sent = 0;
  let failed = 0;

  for (const guest of sendable) {
    const ok = await sendInviteTo(party, {
      id: guest.id,
      fullName: guest.fullName,
      email: guest.email as string,
      inviteToken: guest.inviteToken,
    });
    if (ok) sent += 1;
    else failed += 1;
  }

  revalidatePath(`/dashboard/parties/${party.id}/guests`);
  return success({ sent, failed });
}
