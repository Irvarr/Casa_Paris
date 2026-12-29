import type { Metadata } from "next";

import { Checklist } from "@/components/checklists/checklist";
import { PartyHeader } from "@/components/dashboard/party-header";
import { fmt } from "@/i18n/define";
import { getI18n } from "@/i18n/server";
import { requirePartyPage } from "@/lib/auth/require";
import {
  listAssignees,
  listChecklistTasks,
  summarizeChecklist,
} from "@/lib/checklists/queries";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t.checklist.title };
}

export default async function ChecklistPage({
  params,
}: PageProps<"/[lang]/dashboard/parties/[partyId]/checklist">) {
  const { party, t } = await requirePartyPage(params);

  const [tasks, assignees] = await Promise.all([
    listChecklistTasks(party.id),
    listAssignees(party.id),
  ]);

  const progress = summarizeChecklist(tasks);
  const pct =
    progress.total > 0
      ? Math.round((progress.complete / progress.total) * 100)
      : 0;

  return (
    <main className="mx-auto max-w-3xl px-6 py-12">
      <PartyHeader party={party} title={t.checklist.title}>
        {[
          fmt(t.checklist.progress, { complete: progress.complete, total: progress.total }),
          progress.overdue > 0
            ? fmt(t.checklist.overdue, { count: progress.overdue })
            : null,
          party.eventDate ? null : t.checklist.addDate,
        ]
          .filter(Boolean)
          .join(" · ")}
      </PartyHeader>

      <div
        className="mt-4 h-2 w-full overflow-hidden rounded-full bg-brand-secondary"
        role="progressbar"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={t.checklist.progressLabel}
      >
        <div
          className="h-full rounded-full bg-brand-primary transition-[width] duration-300"
          style={{ width: `${pct}%` }}
        />
      </div>

      <div className="mt-8">
        <Checklist
          partyId={party.id}
          tasks={tasks}
          assignees={assignees}
          todayIso={new Date().toISOString().slice(0, 10)}
        />
      </div>
    </main>
  );
}
