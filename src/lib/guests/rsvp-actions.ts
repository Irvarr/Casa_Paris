"use server";

import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { z } from "zod";

import { getDb } from "@/db";
import { guests } from "@/db/schema";
import { getActionI18n } from "@/i18n/action";
import { localePath } from "@/i18n/config";
import { allowRequest } from "@/lib/rate-limit";

import { getInvitationByToken } from "./queries";

export interface RsvpState {
  error?: string;
}

const rsvpSchema = z.object({
  rsvpStatus: z.enum(["yes", "no", "maybe"]),
  plusOnesCount: z.coerce.number().int().min(0).max(20).default(0),
  plusOneNames: z.string().max(500).optional(),
  dietaryNotes: z.string().max(500).optional(),
  message: z.string().max(1000).optional(),
});

/**
 * Guest-facing RSVP submission. No session — the invite token in the form is
 * the only credential, and it identifies exactly one guest.
 *
 * The guest can come back and change their answer; there's no one-shot lock,
 * because plans change and a locked RSVP just generates a text message to the
 * couple instead.
 */
export async function submitRsvpAction(
  _prev: RsvpState,
  formData: FormData,
): Promise<RsvpState> {
  const { locale, t } = await getActionI18n();
  const token = String(formData.get("inviteToken") ?? "");
  if (!token) return { error: t.errors.rsvpInvalidLink };

  const invitation = await getInvitationByToken(token);
  if (!invitation) return { error: t.errors.rsvpInvalidLink };

  const allowed = await allowRequest("rsvp", {
    limit: 30,
    windowSeconds: 3600,
    subject: token,
  });
  if (!allowed) return { error: t.errors.tooMany };

  const parsed = rsvpSchema.safeParse({
    rsvpStatus: formData.get("rsvpStatus"),
    plusOnesCount: formData.get("plusOnesCount") ?? 0,
    plusOneNames: formData.get("plusOneNames") ?? "",
    dietaryNotes: formData.get("dietaryNotes") ?? "",
    message: formData.get("message") ?? "",
  });

  if (!parsed.success) {
    // Report the field that actually failed. Everything but the status choice
    // is either optional or comes from a control the guest can't get wrong, so
    // a generic message here would misdirect them.
    const failedStatus = parsed.error.issues.some((issue) =>
      issue.path.includes("rsvpStatus"),
    );
    return {
      error: failedStatus ? t.errors.rsvpChoose : t.errors.rsvpGeneric,
    };
  }

  const data = parsed.data;

  // Plus-ones only count for a yes, and never exceed the allowance the owner
  // set — the number comes from a form the guest controls.
  const plusOnesCount =
    data.rsvpStatus === "yes"
      ? Math.min(data.plusOnesCount, invitation.maxPlusOnes)
      : 0;

  const plusOneNames =
    plusOnesCount > 0 && data.plusOneNames
      ? data.plusOneNames
          .split(/[,\n]/)
          .map((name) => name.trim())
          .filter(Boolean)
          .slice(0, plusOnesCount)
      : [];

  await getDb()
    .update(guests)
    .set({
      rsvpStatus: data.rsvpStatus,
      plusOnesCount,
      plusOneNames,
      dietaryNotes: data.dietaryNotes || null,
      message: data.message || null,
      respondedAt: new Date(),
      updatedAt: new Date(),
    })
    .where(eq(guests.id, invitation.guestId));

  redirect(localePath(locale, `/rsvp/${token}/thanks`));
}
