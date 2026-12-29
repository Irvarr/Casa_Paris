"use server";

import { redirect } from "next/navigation";

import { isDatabaseConfigured } from "@/db";
import { getActionI18n } from "@/i18n/action";
import { localePath } from "@/i18n/config";
import { getSession } from "@/lib/auth/session";
import { allowRequest } from "@/lib/rate-limit";

import { planningDraftSchema, type PlanningDraftInput } from "./draft";
import { createDraft } from "./drafts";

/** Keeps the visitor's work and carries it through sign-in to a new event. */
export async function saveDraftAction(
  input: PlanningDraftInput,
): Promise<{ error: string }> {
  const { locale, t } = await getActionI18n();
  const parsed = planningDraftSchema.safeParse(input);
  if (!parsed.success || !isDatabaseConfigured()) {
    return { error: t.errors.checkForm };
  }
  if (!(await allowRequest("draft", { limit: 20, windowSeconds: 3600 }))) {
    return { error: t.errors.tooMany };
  }

  const token = await createDraft(parsed.data);
  const next = localePath(locale, `/dashboard/parties/new?draft=${token}`);
  redirect(
    (await getSession())
      ? next
      : `${localePath(locale, "/login")}?next=${encodeURIComponent(next)}`,
  );
}
