import type { Metadata } from "next";

import { PartyHeader } from "@/components/dashboard/party-header";
import { CourtList } from "@/components/parties/court-list";
import { CourtMemberForm } from "@/components/parties/court-member-form";
import { getI18n } from "@/i18n/server";
import { requirePartyPage } from "@/lib/auth/require";
import { addCourtMemberAction } from "@/lib/parties/actions";
import {
  listCourtMembers,
  listRoles,
  listSponsorships,
} from "@/lib/parties/queries";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t.party.courtTitle };
}

export default async function CourtPage({
  params,
}: PageProps<"/[lang]/dashboard/parties/[partyId]/court">) {
  const { party, locale, t } = await requirePartyPage(params);

  // Roles and sponsorships are per event type, so a quinceañera never offers
  // "best man" and a wedding never offers "última muñeca".
  const [members, roles, sponsorships] = await Promise.all([
    listCourtMembers(party.id),
    listRoles(party.eventType, undefined, locale),
    listSponsorships(party.eventType, undefined, locale),
  ]);

  return (
    <main className="mx-auto max-w-3xl px-6 py-12">
      <PartyHeader
        party={party}
        title={
          party.eventType === "quinceanera"
            ? t.court.titleQuince
            : t.court.titleWedding
        }
      >
        {t.court.intro}
      </PartyHeader>

      <div className="mt-10">
        <CourtList
          partyId={party.id}
          members={members}
          roles={roles}
          sponsorships={sponsorships}
        />
      </div>

      <section className="mt-10 rounded-card border border-brand-border p-6">
        <h2 className="text-2xl">{t.court.addTitle}</h2>
        <div className="mt-5">
          <CourtMemberForm
            action={addCourtMemberAction}
            partyId={party.id}
            roles={roles}
            sponsorships={sponsorships}
            submitLabel={t.court.addSubmit}
          />
        </div>
      </section>
    </main>
  );
}
