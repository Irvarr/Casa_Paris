import "server-only";
import { Resend } from "resend";

import { serverEnv } from "@/lib/env";

let cached: Resend | null = null;

function client(): Resend {
  if (!cached) cached = new Resend(serverEnv.resendApiKey);
  return cached;
}

export interface SendEmailInput {
  to: string;
  subject: string;
  html: string;
  text?: string;
  replyTo?: string;
}

export type SendEmailResult =
  | { ok: true; messageId: string | null }
  | { ok: false; error: string };

/**
 * Thin wrapper over Resend that normalizes the result. Callers (magic link in
 * M3, invites in M4) persist the returned `messageId` so webhook delivery
 * events can be correlated back to the send.
 */
export async function sendEmail(
  input: SendEmailInput,
): Promise<SendEmailResult> {
  try {
    const { data, error } = await client().emails.send({
      from: serverEnv.emailFrom,
      to: input.to,
      subject: input.subject,
      html: input.html,
      text: input.text,
      replyTo: input.replyTo,
    });

    if (error) return { ok: false, error: error.message };
    return { ok: true, messageId: data?.id ?? null };
  } catch (cause) {
    return {
      ok: false,
      error: cause instanceof Error ? cause.message : "unknown send failure",
    };
  }
}
