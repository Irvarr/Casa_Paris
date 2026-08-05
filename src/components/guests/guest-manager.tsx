"use client";

import { useActionState, useState } from "react";

import {
  addGuestAction,
  importGuestsAction,
  removeGuestAction,
  sendInvitesAction,
  updateGuestAction,
  type GuestActionState,
} from "@/lib/guests/actions";
import type { Guest } from "@/lib/guests/queries";

const field =
  "min-h-[52px] w-full rounded-brand border border-brand-border bg-brand-bg px-4 py-3 outline-none focus:border-brand-primary";

const statusStyles: Record<string, string> = {
  yes: "bg-brand-success/10 text-brand-success",
  no: "bg-brand-danger/10 text-brand-danger",
  maybe: "bg-brand-warning/10 text-brand-warning",
  pending: "bg-brand-secondary text-brand-text-light",
};

const statusLabels: Record<string, string> = {
  yes: "Attending",
  no: "Declined",
  maybe: "Maybe",
  pending: "No reply yet",
};

export function GuestManager({
  partyId,
  guests,
  rsvpBaseUrl,
}: {
  partyId: string;
  guests: Guest[];
  rsvpBaseUrl: string;
}) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  async function copyLink(guest: Guest) {
    try {
      await navigator.clipboard.writeText(`${rsvpBaseUrl}/${guest.inviteToken}`);
      setCopiedId(guest.id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // Clipboard blocked; nothing useful left to try.
    }
  }

  return (
    <div className="flex flex-col gap-10">
      <section>
        <h2 className="text-xl">Guests</h2>
        {guests.length === 0 ? (
          <p className="mt-4 rounded-brand border border-brand-border bg-brand-surface p-8 text-center text-brand-text-light">
            No guests yet. Add someone below, or paste a list.
          </p>
        ) : (
          <ul className="mt-4 flex flex-col gap-3">
            {guests.map((guest) => (
              <li
                key={guest.id}
                className="rounded-brand border border-brand-border bg-brand-surface p-5"
              >
                {editingId === guest.id ? (
                  <div>
                    <EditGuestForm partyId={partyId} guest={guest} />
                    <button
                      type="button"
                      onClick={() => setEditingId(null)}
                      className="mt-3 text-sm text-brand-text-light hover:text-brand-accent"
                    >
                      Done
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-lg">{guest.fullName}</p>
                        <span
                          className={`rounded-full px-2 py-0.5 text-xs ${statusStyles[guest.rsvpStatus]}`}
                        >
                          {statusLabels[guest.rsvpStatus]}
                        </span>
                        {guest.rsvpStatus === "yes" && guest.plusOnesCount > 0 ? (
                          <span className="text-xs text-brand-text-light">
                            +{guest.plusOnesCount}
                          </span>
                        ) : null}
                        {guest.lastInviteStatus === "bounced" ||
                        guest.lastInviteStatus === "failed" ? (
                          <span className="rounded-full bg-brand-danger/10 px-2 py-0.5 text-xs text-brand-danger">
                            Email {guest.lastInviteStatus}
                          </span>
                        ) : null}
                      </div>

                      <p className="mt-1 text-sm text-brand-text-light">
                        {[
                          guest.email,
                          guest.phone,
                          guest.maxPlusOnes > 0
                            ? `may bring ${guest.maxPlusOnes}`
                            : null,
                        ]
                          .filter(Boolean)
                          .join(" · ") || "No contact details"}
                      </p>

                      {guest.dietaryNotes ? (
                        <p className="mt-1 text-sm text-brand-text-light">
                          Dietary: {guest.dietaryNotes}
                        </p>
                      ) : null}
                      {guest.message ? (
                        <p className="mt-1 text-sm italic text-brand-text-light">
                          “{guest.message}”
                        </p>
                      ) : null}
                    </div>

                    <div className="flex flex-wrap items-center gap-1">
                      <button
                        type="button"
                        onClick={() => copyLink(guest)}
                        className="px-3 py-2 text-sm text-brand-accent"
                      >
                        {copiedId === guest.id ? "Copied!" : "Copy link"}
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingId(guest.id)}
                        className="px-3 py-2 text-sm text-brand-accent"
                      >
                        Edit
                      </button>
                      <form action={removeGuestAction}>
                        <input type="hidden" name="partyId" value={partyId} />
                        <input type="hidden" name="guestId" value={guest.id} />
                        <button
                          type="submit"
                          className="px-3 py-2 text-sm text-brand-text-light hover:text-brand-danger"
                        >
                          Remove
                        </button>
                      </form>
                    </div>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="rounded-brand border border-brand-border p-6">
        <h2 className="text-xl">Add a guest</h2>
        <div className="mt-6">
          <AddGuestForm partyId={partyId} />
        </div>
      </section>

      <section className="rounded-brand border border-brand-border p-6">
        <h2 className="text-xl">Import a list</h2>
        <p className="mt-2 text-sm text-brand-text-light">
          Paste rows from a spreadsheet. A header row is optional; columns can be
          in any order. Guests already on the list are matched by email and
          updated rather than duplicated.
        </p>
        <div className="mt-6">
          <ImportForm partyId={partyId} />
        </div>
      </section>

      <section className="rounded-brand border border-brand-border p-6">
        <h2 className="text-xl">Send invitations</h2>
        <p className="mt-2 text-sm text-brand-text-light">
          Emails everyone with an address who hasn&rsquo;t been invited yet.
        </p>
        <div className="mt-4">
          <SendInvitesForm partyId={partyId} />
        </div>
      </section>
    </div>
  );
}

/**
 * Remounts the fields after each successful add via the changing key, so the
 * next guest starts from a blank form instead of the previous entry.
 */
function AddGuestForm({ partyId }: { partyId: string }) {
  const [state, action, pending] = useActionState<GuestActionState, FormData>(
    addGuestAction,
    {},
  );

  return (
    <GuestFields
      key={state.at ?? 0}
      formAction={action}
      pending={pending}
      error={state.error}
      partyId={partyId}
      submitLabel="Add guest"
    />
  );
}

function EditGuestForm({
  partyId,
  guest,
}: {
  partyId: string;
  guest: Guest;
}) {
  const [state, action, pending] = useActionState<GuestActionState, FormData>(
    updateGuestAction,
    {},
  );

  return (
    <GuestFields
      formAction={action}
      pending={pending}
      error={state.error}
      partyId={partyId}
      guest={guest}
      submitLabel="Save"
    />
  );
}

interface GuestFieldsProps {
  formAction: (formData: FormData) => void;
  pending: boolean;
  error?: string;
  partyId: string;
  guest?: Guest;
  submitLabel: string;
}

function GuestFields({
  formAction,
  pending,
  error,
  partyId,
  guest,
  submitLabel,
}: GuestFieldsProps) {
  const id = guest?.id ?? "new";

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <input type="hidden" name="partyId" value={partyId} />
      {guest ? <input type="hidden" name="guestId" value={guest.id} /> : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor={`gname-${id}`} className="text-sm text-brand-text-light">
            Name
          </label>
          <input
            id={`gname-${id}`}
            name="fullName"
            required
            maxLength={120}
            defaultValue={guest?.fullName}
            className={`${field} mt-2`}
          />
        </div>
        <div>
          <label
            htmlFor={`gemail-${id}`}
            className="text-sm text-brand-text-light"
          >
            Email
          </label>
          <input
            id={`gemail-${id}`}
            name="email"
            type="email"
            defaultValue={guest?.email ?? ""}
            placeholder="Needed to send an invite"
            className={`${field} mt-2`}
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor={`gphone-${id}`}
            className="text-sm text-brand-text-light"
          >
            Phone
          </label>
          <input
            id={`gphone-${id}`}
            name="phone"
            maxLength={40}
            defaultValue={guest?.phone ?? ""}
            placeholder="Optional"
            className={`${field} mt-2`}
          />
        </div>
        <div>
          <label
            htmlFor={`gplus-${id}`}
            className="text-sm text-brand-text-light"
          >
            Plus-ones allowed
          </label>
          <input
            id={`gplus-${id}`}
            name="maxPlusOnes"
            type="number"
            min={0}
            max={20}
            defaultValue={guest?.maxPlusOnes ?? 0}
            className={`${field} mt-2`}
          />
        </div>
      </div>

      {error ? (
        <p role="alert" className="text-sm text-brand-danger">
          {error}
        </p>
      ) : null}

      <div>
        <button
          type="submit"
          disabled={pending}
          className="min-h-[52px] rounded-brand bg-brand-primary px-6 py-3 text-white transition-colors hover:bg-brand-accent disabled:opacity-40"
        >
          {pending ? "Saving…" : submitLabel}
        </button>
      </div>
    </form>
  );
}

function ImportForm({ partyId }: { partyId: string }) {
  const [state, action, pending] = useActionState<GuestActionState, FormData>(
    importGuestsAction,
    {},
  );

  return (
    <form action={action} className="flex flex-col gap-4">
      <input type="hidden" name="partyId" value={partyId} />
      <label htmlFor="csv" className="sr-only">
        Guest list
      </label>
      <textarea
        id="csv"
        name="csv"
        rows={6}
        placeholder={"Name, Email, Phone, Plus Ones\nAna López, ana@example.com, 555-0100, 2"}
        className="w-full rounded-brand border border-brand-border bg-brand-bg px-4 py-3 font-mono text-sm outline-none focus:border-brand-primary"
      />

      {state.error ? (
        <p role="alert" className="text-sm text-brand-danger">
          {state.error}
        </p>
      ) : null}

      {state.ok && state.imported !== undefined ? (
        <p className="text-sm text-brand-success">
          Imported {state.imported}{" "}
          {state.imported === 1 ? "guest" : "guests"}
          {state.skipped ? `, skipped ${state.skipped}` : ""}.
        </p>
      ) : null}

      <div>
        <button
          type="submit"
          disabled={pending}
          className="min-h-[52px] rounded-brand border border-brand-border px-6 py-3 text-brand-accent transition-colors hover:bg-brand-secondary disabled:opacity-40"
        >
          {pending ? "Importing…" : "Import guests"}
        </button>
      </div>
    </form>
  );
}

function SendInvitesForm({ partyId }: { partyId: string }) {
  const [state, action, pending] = useActionState<GuestActionState, FormData>(
    sendInvitesAction,
    {},
  );

  return (
    <form action={action} className="flex flex-col gap-3">
      <input type="hidden" name="partyId" value={partyId} />

      {state.error ? (
        <p role="alert" className="text-sm text-brand-danger">
          {state.error}
        </p>
      ) : null}

      {state.ok && state.sent !== undefined ? (
        <p className="text-sm text-brand-success">
          Sent {state.sent} {state.sent === 1 ? "invitation" : "invitations"}
          {state.failed ? `, ${state.failed} failed` : ""}.
        </p>
      ) : null}

      <div>
        <button
          type="submit"
          disabled={pending}
          className="min-h-[52px] rounded-brand bg-brand-primary px-6 py-3 text-white transition-colors hover:bg-brand-accent disabled:opacity-40"
        >
          {pending ? "Sending…" : "Send invitations"}
        </button>
      </div>
    </form>
  );
}
