"use server";

import { redirect } from "next/navigation";
import { z } from "zod";

import { getActionI18n } from "@/i18n/action";
import { localePath } from "@/i18n/config";
import { allowRequest } from "@/lib/rate-limit";

import { requestMagicLink, verifyMagicLink } from "./magic-link";
import { safeNextPath } from "./next-path";
import { createSession, destroySession } from "./session";

const emailSchema = z.email().max(320);

export interface LoginState {
  error?: string;
  /** Only populated on localhost without email configured. */
  devLink?: string;
}

export async function requestLoginAction(
  _prev: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const { locale, t } = await getActionI18n();

  const parsed = emailSchema.safeParse(String(formData.get("email") ?? "").trim());
  if (!parsed.success) return { error: t.errors.emailInvalid };

  // Per address as well as per visitor, so nobody's inbox can be flooded.
  const allowed =
    (await allowRequest("login-ip", { limit: 15, windowSeconds: 900 })) &&
    (await allowRequest("login-email", {
      limit: 5,
      windowSeconds: 900,
      subject: parsed.data.toLowerCase(),
    }));
  if (!allowed) return { error: t.errors.tooMany };

  const result = await requestMagicLink(parsed.data, {
    locale,
    next: safeNextPath(formData.get("next")),
  });
  if (!result.ok) return { error: t.errors.emailSendFailed };
  if (result.devLink) return { devLink: result.devLink };

  redirect(
    localePath(
      locale,
      `/login/check-email?email=${encodeURIComponent(parsed.data)}`,
    ),
  );
}

/** The only thing that uses up a sign-in link: opening it changes nothing. */
export async function confirmLoginAction(formData: FormData): Promise<void> {
  const { locale } = await getActionI18n();
  const next = safeNextPath(formData.get("next"));
  const result = await verifyMagicLink(
    String(formData.get("email") ?? ""),
    String(formData.get("token") ?? ""),
  );
  if (!result.ok) {
    const params = new URLSearchParams({ error: result.error });
    if (next) params.set("next", next);
    redirect(localePath(locale, `/login?${params}`));
  }
  await createSession(result.userId);
  redirect(next ?? localePath(locale, "/dashboard"));
}

export async function logoutAction(): Promise<void> {
  const { locale } = await getActionI18n();
  await destroySession();
  redirect(localePath(locale, "/"));
}
