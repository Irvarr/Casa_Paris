"use server";

import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { z } from "zod";

import { getDb } from "@/db";
import { eventSites } from "@/db/schema";
import { getActionI18n } from "@/i18n/action";
import { localePath } from "@/i18n/config";
import { requireActionParty } from "@/lib/auth/require";
import type { ActionState } from "@/lib/parties/actions";
import { allowRequest } from "@/lib/rate-limit";
import { revalidateLocalized } from "@/lib/revalidate";
import { slugify, tokensMatch } from "@/lib/tokens";

import { normalizePasscode, rememberPass } from "./access";
import { ensureSite, getSiteBySlug } from "./queries";
import { siteContentSchema } from "./schema";
import { siteThemes } from "./themes";

const settingsSchema = z.object({
  theme: z.enum(siteThemes.map((theme) => theme.key)),
  slug: z.string().trim().max(80),
  passcode: z.string().trim().max(40),
});

export async function saveSiteAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const { party, t } = await requireActionParty(formData);
  const settings = settingsSchema.safeParse({
    theme: formData.get("theme"),
    slug: formData.get("slug") ?? "",
    passcode: formData.get("passcode") ?? "",
  });
  const content = siteContentSchema.safeParse(
    readJson(String(formData.get("content") ?? "")),
  );
  if (!settings.success || !content.success) return { error: t.errors.checkForm };

  // Rows left blank in the editor aren't worth keeping.
  content.data.schedule = content.data.schedule.filter((row) => row.title);
  content.data.faq = content.data.faq.filter((row) => row.question && row.answer);

  const slug = slugify(settings.data.slug);
  if (slug.length < 4) return { error: t.errors.slugShort };
  const passcode = normalizePasscode(settings.data.passcode) || null;
  if (passcode && passcode.length < 6) return { error: t.errors.passcodeShort };

  const site = await ensureSite(party);
  const taken = await getSiteBySlug(slug);
  if (taken && taken.party.id !== party.id) return { error: t.errors.slugTaken };

  await getDb()
    .update(eventSites)
    .set({
      slug,
      theme: settings.data.theme,
      passcode,
      content: content.data,
      updatedAt: new Date(),
    })
    .where(eq(eventSites.partyId, party.id));

  revalidateLocalized(`/dashboard/parties/${party.id}`);
  revalidateLocalized(`/dashboard/parties/${party.id}/website`);
  revalidateLocalized(`/e/${site.slug}`);
  revalidateLocalized(`/e/${slug}`);
  return { ok: true, at: Date.now() };
}

function readJson(value: string): unknown {
  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
}

export async function setSitePublishedAction(formData: FormData): Promise<void> {
  const { party } = await requireActionParty(formData);
  const site = await ensureSite(party);
  await getDb()
    .update(eventSites)
    .set({ isPublished: formData.get("publish") === "true", updatedAt: new Date() })
    .where(eq(eventSites.partyId, party.id));
  revalidateLocalized(`/dashboard/parties/${party.id}`);
  revalidateLocalized(`/dashboard/parties/${party.id}/website`);
  revalidateLocalized(`/e/${site.slug}`);
}

export interface PasscodeState {
  error?: string;
}

export async function enterPasscodeAction(
  _prev: PasscodeState,
  formData: FormData,
): Promise<PasscodeState> {
  const { locale, t } = await getActionI18n();
  const slug = String(formData.get("slug") ?? "");
  const given = normalizePasscode(String(formData.get("passcode") ?? ""));

  // Passcodes are short, so guessing is limited per visitor and per site.
  const allowed =
    (await allowRequest("site-pass-ip", { limit: 20, windowSeconds: 900 })) &&
    (await allowRequest("site-pass-slug", {
      limit: 200,
      windowSeconds: 900,
      subject: slug,
    })) &&
    (await allowRequest("site-pass-day", {
      limit: 1000,
      windowSeconds: 86_400,
      subject: slug,
    }));
  if (!allowed) return { error: t.errors.tooMany };

  const found = await getSiteBySlug(slug);
  if (!found?.site.isPublished || !found.site.passcode) {
    return { error: t.event.passcodeWrong };
  }
  if (!tokensMatch(given, found.site.passcode)) {
    return { error: t.event.passcodeWrong };
  }
  await rememberPass(slug, found.site.passcode);
  redirect(localePath(locale, `/e/${found.site.slug}`));
}
