import type { Metadata } from "next";

import { PartyHeader } from "@/components/dashboard/party-header";
import { DeletePartyButton } from "@/components/parties/delete-party-button";
import { PartyForm } from "@/components/parties/party-form";
import { getI18n } from "@/i18n/server";
import { requirePartyPage } from "@/lib/auth/require";
import { updatePartyAction } from "@/lib/parties/actions";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t.party.settings };
}

export default async function PartySettingsPage({
  params,
}: PageProps<"/[lang]/dashboard/parties/[partyId]/settings">) {
  const { party, t } = await requirePartyPage(params);

  return (
    <main className="mx-auto max-w-2xl px-6 py-12">
      <PartyHeader party={party} title={t.party.settings} />

      <div className="mt-8">
        <PartyForm
          action={updatePartyAction}
          submitLabel={t.party.saveChanges}
          partyId={party.id}
          defaults={party}
        />
      </div>

      <div className="mt-12 rounded-card border border-brand-danger/30 p-6">
        <h2 className="text-2xl">{t.party.deleteTitle}</h2>
        <p className="mt-2 text-brand-text-light">{t.party.deleteBody}</p>
        <div className="mt-4">
          <DeletePartyButton partyId={party.id} partyName={party.name} />
        </div>
      </div>
    </main>
  );
}
