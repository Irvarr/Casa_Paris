import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { Checklist } from "@/components/checklists/checklist";
import { getSession } from "@/lib/auth/session";
import {
  listAssignees,
  listChecklistTasks,
  summarizeChecklist,
} from "@/lib/checklists/queries";
import { getOwnedParty } from "@/lib/parties/queries";

export const metadata: Metadata = {
  title: "Checklist",
  robots: { index: false },
};

export default async function ChecklistPage({
  params,
}: PageProps<"/dashboard/parties/[partyId]/checklist">) {
  const session = await getSession();
  if (!session) redirect("/login");

  const { partyId } = await params;
  const party = await getOwnedParty(partyId, session.id);
  if (!party) notFound();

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
      <Link
        href={`/dashboard/parties/${party.id}`}
        className="text-sm text-brand-text-light transition-colors hover:text-brand-accent"
      >
        ← {party.name}
      </Link>

      <h1 className="mt-4 text-3xl">Checklist</h1>
      <p className="mt-3 text-brand-text-light">
        {progress.complete} of {progress.total} done
        {progress.overdue > 0 ? ` · ${progress.overdue} overdue` : ""}
        {party.eventDate ? "" : " · add an event date to schedule these"}
      </p>

      <div
        className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-brand-secondary"
        role="progressbar"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Checklist progress"
      >
        <div
          className="h-full rounded-full bg-brand-primary transition-[width] duration-300"
          style={{ width: `${pct}%` }}
        />
      </div>

      <div className="mt-10">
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
