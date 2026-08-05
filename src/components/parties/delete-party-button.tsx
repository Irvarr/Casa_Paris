"use client";

import { useState } from "react";

import { deletePartyAction } from "@/lib/parties/actions";

/**
 * Two-step delete. Cheap guard against a misplaced click destroying months of
 * planning — the confirm state names the event so it's clear what's going.
 */
export function DeletePartyButton({
  partyId,
  partyName,
}: {
  partyId: string;
  partyName: string;
}) {
  const [confirming, setConfirming] = useState(false);

  if (!confirming) {
    return (
      <button
        type="button"
        onClick={() => setConfirming(true)}
        className="rounded-brand border border-brand-danger/40 px-5 py-3 text-brand-danger transition-colors hover:bg-brand-danger/5"
      >
        Delete event
      </button>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <span className="text-sm">
        Delete <strong>{partyName}</strong>?
      </span>
      <form action={deletePartyAction}>
        <input type="hidden" name="partyId" value={partyId} />
        <button
          type="submit"
          className="rounded-brand bg-brand-danger px-5 py-3 text-white transition-opacity hover:opacity-90"
        >
          Yes, delete
        </button>
      </form>
      <button
        type="button"
        onClick={() => setConfirming(false)}
        className="px-3 py-3 text-brand-text-light transition-colors hover:text-brand-accent"
      >
        Cancel
      </button>
    </div>
  );
}
