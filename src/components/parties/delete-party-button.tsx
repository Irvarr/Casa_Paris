"use client";

import { useState } from "react";

import { button } from "@/components/ui";
import { useMessages } from "@/i18n/client";
import { fmt } from "@/i18n/define";
import { deletePartyAction } from "@/lib/parties/actions";

/** Two steps, naming the event, so a stray tap can't undo months of planning. */
export function DeletePartyButton({
  partyId,
  partyName,
}: {
  partyId: string;
  partyName: string;
}) {
  const t = useMessages("party");
  const common = useMessages("common");
  const [confirming, setConfirming] = useState(false);

  if (!confirming) {
    return (
      <button
        type="button"
        onClick={() => setConfirming(true)}
        className={`${button.secondary} border-brand-danger/40 text-brand-danger hover:border-brand-danger`}
      >
        {t.deleteButton}
      </button>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <span>{fmt(t.deleteConfirm, { name: partyName })}</span>
      <form action={deletePartyAction}>
        <input type="hidden" name="partyId" value={partyId} />
        <button type="submit" className={button.danger}>
          {t.deleteYes}
        </button>
      </form>
      <button
        type="button"
        onClick={() => setConfirming(false)}
        className={button.quiet}
      >
        {common.cancel}
      </button>
    </div>
  );
}
