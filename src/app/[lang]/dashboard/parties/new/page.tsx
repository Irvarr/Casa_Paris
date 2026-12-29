import type { Metadata } from "next";

import { PartyForm } from "@/components/parties/party-form";
import { Link } from "@/i18n/client";
import { getI18n } from "@/i18n/server";
import { requireUser } from "@/lib/auth/require";
import { createPartyAction } from "@/lib/parties/actions";
import { readDraft } from "@/lib/planning/drafts";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t.party.newEvent };
}

export default async function NewPartyPage({
  searchParams,
}: PageProps<"/[lang]/dashboard/parties/new">) {
  const { type, date, draft: token } = await searchParams;
  const { t } = await requireUser();
  const draft = await readDraft(token);

  return (
    <main className="mx-auto max-w-2xl px-6 py-12">
      <Link
        href="/dashboard"
        className="text-sm text-brand-text-light transition-colors hover:text-brand-accent"
      >
        ← {t.party.yourEvents}
      </Link>
      <h1 className="mt-3 text-4xl">{t.party.newEvent}</h1>
      <p className="mt-3 text-brand-text-light">{t.party.changeLater}</p>
      {draft ? (
        <p className="mt-5 rounded-brand bg-brand-blush p-4">{t.party.draftReady}</p>
      ) : null}
      <div className="mt-8">
        <PartyForm
          action={createPartyAction}
          submitLabel={t.party.createEvent}
          draft={draft ? String(token) : undefined}
          defaults={{
            eventType:
              draft?.eventType ?? (type === "wedding" ? "wedding" : "quinceanera"),
            eventDate:
              draft?.eventDate ??
              (typeof date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(date)
                ? date
                : null),
          }}
        />
      </div>
    </main>
  );
}
