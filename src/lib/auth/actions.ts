"use server";

import { redirect } from "next/navigation";
import { z } from "zod";

import { getActionI18n } from "@/i18n/action";
import { localePath } from "@/i18n/config";
import { allowRequest } from "@/lib/rate-limit";

import { requestMagicLink } from "./magic-link";
import { safeNextPath } from "./next-path";
import { destroySession } from "./session";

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

export async function logoutAction(): Promise<void> {
  const { locale } = await getActionI18n();
  await destroySession();
  redirect(localePath(locale, "/"));
}
