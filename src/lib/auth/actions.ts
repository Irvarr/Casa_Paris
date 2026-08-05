"use server";

import { redirect } from "next/navigation";
import { z } from "zod";

import { requestMagicLink } from "./magic-link";
import { destroySession } from "./session";

const emailSchema = z.email().max(320);

export interface LoginState {
  error?: string;
  /** Only populated when Resend isn't configured, so local dev can proceed. */
  devLink?: string;
}

export async function requestLoginAction(
  _prev: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const parsed = emailSchema.safeParse(formData.get("email"));
  if (!parsed.success) {
    return { error: "Please enter a valid email address." };
  }

  const result = await requestMagicLink(parsed.data);
  if (!result.ok) {
    return { error: "We couldn't send that email. Please try again." };
  }

  if (result.devLink) return { devLink: result.devLink };

  redirect(`/login/check-email?email=${encodeURIComponent(parsed.data)}`);
}

export async function logoutAction(): Promise<void> {
  await destroySession();
  redirect("/");
}
