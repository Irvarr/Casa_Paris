import "server-only";
import { notFound, redirect } from "next/navigation";

import { getActionI18n } from "@/i18n/action";
import { localePath, type Locale } from "@/i18n/config";
import type { Messages } from "@/i18n/messages";
import { getI18n } from "@/i18n/server";
import { getOwnedParty, type Party } from "@/lib/parties/queries";

import { getSession, type SessionUser } from "./session";

interface Signed {
  user: SessionUser;
  locale: Locale;
  t: Messages;
}

/** For pages: the signed-in user, or a trip to the login page. */
export async function requireUser(): Promise<Signed> {
  const { locale, t } = await getI18n();
  const user = await getSession();
  if (!user) redirect(localePath(locale, "/login"));
  return { user, locale, t };
}

/** For pages under one event: also proves the visitor owns it. */
export async function requirePartyPage(
  params: Promise<{ partyId: string }>,
): Promise<Signed & { party: Party }> {
  const signed = await requireUser();
  const { partyId } = await params;
  const party = await getOwnedParty(partyId, signed.user.id);
  if (!party) notFound();
  return { ...signed, party };
}

/** For Server Actions, where a user id in the form is never trusted. */
export async function requireActionUser(): Promise<Signed> {
  const { locale, t } = await getActionI18n();
  const user = await getSession();
  if (!user) redirect(localePath(locale, "/login"));
  return { user, locale, t };
}

/**
 * For Server Actions on an event. The party id in the form is a request, not a
 * claim: ownership comes from the session.
 */
export async function requireActionParty(
  formData: FormData,
): Promise<Signed & { party: Party }> {
  const signed = await requireActionUser();
  const party = await getOwnedParty(
    String(formData.get("partyId") ?? ""),
    signed.user.id,
  );
  if (!party) redirect(localePath(signed.locale, "/dashboard"));
  return { ...signed, party };
}
