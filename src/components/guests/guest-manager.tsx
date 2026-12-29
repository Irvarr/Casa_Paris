"use client";

import { useActionState, useState } from "react";

import { CopyButton, WhatsAppLink } from "@/components/share";
import {
  button,
  EmptyState,
  field,
  Field,
  FormError,
  FormSuccess,
} from "@/components/ui";
import { useLocale, useMessages } from "@/i18n/client";
import { fmt, plural } from "@/i18n/define";
import {
  addGuestAction,
  importGuestsAction,
  removeGuestAction,
  sendInvitesAction,
  updateGuestAction,
  type GuestActionState,
} from "@/lib/guests/actions";
import type { Guest } from "@/lib/guests/queries";

const statusStyles: Record<string, string> = {
  yes: "bg-brand-success/10 text-brand-success",
  no: "bg-brand-danger/10 text-brand-danger",
  maybe: "bg-brand-warning/10 text-brand-warning",
  pending: "bg-brand-secondary text-brand-text-light",
};

const panel = "rounded-card border border-brand-border p-6";

export function GuestManager({
  partyId,
  partyName,
  guests,
  rsvpBaseUrl,
  whatsappTemplate,
}: {
  partyId: string;
  partyName: string;
  guests: Guest[];
  rsvpBaseUrl: string;
  /** In the event's language, which may differ from the owner's. */
  whatsappTemplate: string;
}) {
  const t = useMessages("guests");
  const common = useMessages("common");
  const [editingId, setEditingId] = useState<string | null>(null);

  const statusLabels: Record<string, string> = {
    yes: t.attending,
    no: t.declined,
    maybe: t.maybe,
    pending: t.statusPending,
  };

  return (
    <div className="flex flex-col gap-10">
      <section>
        <h2 className="text-2xl">{t.guestsHeading}</h2>
        {guests.length === 0 ? (
          <div className="mt-4">
            <EmptyState>{t.empty}</EmptyState>
          </div>
        ) : (
          <ul className="mt-4 divide-y divide-brand-border rounded-card border border-brand-border">
            {guests.map((guest) => {
              const link = `${rsvpBaseUrl}/${guest.inviteToken}`;
              return (
                <li key={guest.id} className="p-5">
                  {editingId === guest.id ? (
                    <div>
                      <EditGuestForm partyId={partyId} guest={guest} />
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className={`${button.quiet} mt-3`}
                      >
                        {common.done}
                      </button>
                    </div>
                  ) : (
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-lg font-semibold">{guest.fullName}</p>
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${statusStyles[guest.rsvpStatus]}`}
                          >
                            {statusLabels[guest.rsvpStatus]}
                            {guest.rsvpStatus === "yes" && guest.plusOnesCount > 0
                              ? ` +${guest.plusOnesCount}`
                              : ""}
                          </span>
                          {guest.lastInviteStatus === "bounced" ||
                          guest.lastInviteStatus === "failed" ? (
                            <span className="rounded-full bg-brand-danger/10 px-2.5 py-0.5 text-xs font-semibold text-brand-danger">
                              {guest.lastInviteStatus === "bounced"
                                ? t.emailBounced
                                : t.emailFailed}
                            </span>
                          ) : null}
                        </div>

                        <p className="mt-1 text-sm text-brand-text-light">
                          {[
                            guest.email,
                            guest.phone,
                            guest.maxPlusOnes > 0
                              ? fmt(t.mayBring, { count: guest.maxPlusOnes })
                              : null,
                          ]
                            .filter(Boolean)
                            .join(" · ") || t.noContact}
                        </p>
                        {guest.dietaryNotes ? (
                          <p className="mt-1 text-sm text-brand-text-light">
                            {fmt(t.dietary, { notes: guest.dietaryNotes })}
                          </p>
                        ) : null}
                        {guest.message ? (
                          <p className="mt-1 text-sm text-brand-text-light">
                            “{guest.message}”
                          </p>
                        ) : null}
                      </div>

                      <div className="flex flex-wrap items-center">
                        <WhatsAppLink
                          compact
                          text={fmt(whatsappTemplate, {
                            name: guest.fullName,
                            event: partyName,
                            url: link,
                          })}
                        />
                        <CopyButton value={link} />
                        <button
                          type="button"
                          onClick={() => setEditingId(guest.id)}
                          className={button.quiet}
                        >
                          {common.edit}
                        </button>
                        <form action={removeGuestAction}>
                          <input type="hidden" name="partyId" value={partyId} />
                          <input type="hidden" name="guestId" value={guest.id} />
                          <button
                            type="submit"
                            className={`${button.quiet} hover:text-brand-danger`}
                          >
                            {common.remove}
                          </button>
                        </form>
                      </div>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section className={panel}>
        <h2 className="text-2xl">{t.addTitle}</h2>
        <div className="mt-5">
          <AddGuestForm partyId={partyId} />
        </div>
      </section>

      <section className={panel}>
        <h2 className="text-2xl">{t.sendTitle}</h2>
        <p className="mt-2 text-brand-text-light">{t.sendBody}</p>
        <div className="mt-4">
          <SendInvitesForm partyId={partyId} />
        </div>
      </section>

      <section className={panel}>
        <h2 className="text-2xl">{t.importTitle}</h2>
        <p className="mt-2 text-brand-text-light">{t.importBody}</p>
        <div className="mt-5">
          <ImportForm partyId={partyId} />
        </div>
      </section>
    </div>
  );
}

/** The changing key gives the next guest a blank form after each add. */
function AddGuestForm({ partyId }: { partyId: string }) {
  const t = useMessages("guests");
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
      submitLabel={t.addSubmit}
    />
  );
}

function EditGuestForm({ partyId, guest }: { partyId: string; guest: Guest }) {
  const common = useMessages("common");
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
      submitLabel={common.save}
    />
  );
}

function GuestFields({
  formAction,
  pending,
  error,
  partyId,
  guest,
  submitLabel,
}: {
  formAction: (formData: FormData) => void;
  pending: boolean;
  error?: string;
  partyId: string;
  guest?: Guest;
  submitLabel: string;
}) {
  const t = useMessages("guests");
  const common = useMessages("common");
  const id = guest?.id ?? "new";

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <input type="hidden" name="partyId" value={partyId} />
      {guest ? <input type="hidden" name="guestId" value={guest.id} /> : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <Field id={`gname-${id}`} label={t.name}>
          <input
            id={`gname-${id}`}
            name="fullName"
            required
            maxLength={120}
            defaultValue={guest?.fullName}
            className={field}
          />
        </Field>
        <Field id={`gemail-${id}`} label={t.email}>
          <input
            id={`gemail-${id}`}
            name="email"
            type="email"
            defaultValue={guest?.email ?? ""}
            placeholder={t.emailPlaceholder}
            className={field}
          />
        </Field>
        <Field id={`gphone-${id}`} label={t.phone}>
          <input
            id={`gphone-${id}`}
            name="phone"
            type="tel"
            maxLength={40}
            defaultValue={guest?.phone ?? ""}
            placeholder={common.optional}
            className={field}
          />
        </Field>
        <Field id={`gplus-${id}`} label={t.plusOnes}>
          <input
            id={`gplus-${id}`}
            name="maxPlusOnes"
            type="number"
            min={0}
            max={20}
            defaultValue={guest?.maxPlusOnes ?? 0}
            className={field}
          />
        </Field>
      </div>

      <FormError>{error}</FormError>

      <div>
        <button type="submit" disabled={pending} className={button.primary}>
          {pending ? common.saving : submitLabel}
        </button>
      </div>
    </form>
  );
}

function ImportForm({ partyId }: { partyId: string }) {
  const t = useMessages("guests");
  const locale = useLocale();
  const [state, action, pending] = useActionState<GuestActionState, FormData>(
    importGuestsAction,
    {},
  );

  return (
    <form action={action} className="flex flex-col gap-4">
      <input type="hidden" name="partyId" value={partyId} />
      <label htmlFor="csv" className="sr-only">
        {t.importLabel}
      </label>
      <textarea
        id="csv"
        name="csv"
        rows={6}
        placeholder={t.importPlaceholder}
        className={`${field} font-mono text-sm`}
      />

      <FormError>{state.error}</FormError>
      {state.ok && state.imported !== undefined ? (
        <FormSuccess>
          {[
            plural(locale, t.imported, state.imported),
            state.skipped ? fmt(t.skipped, { count: state.skipped }) : null,
          ]
            .filter(Boolean)
            .join(", ")}
        </FormSuccess>
      ) : null}

      <div>
        <button type="submit" disabled={pending} className={button.secondary}>
          {pending ? t.importing : t.importSubmit}
        </button>
      </div>
    </form>
  );
}

function SendInvitesForm({ partyId }: { partyId: string }) {
  const t = useMessages("guests");
  const locale = useLocale();
  const [state, action, pending] = useActionState<GuestActionState, FormData>(
    sendInvitesAction,
    {},
  );

  return (
    <form action={action} className="flex flex-col gap-3">
      <input type="hidden" name="partyId" value={partyId} />

      <FormError>{state.error}</FormError>
      {state.ok && state.sent !== undefined ? (
        <FormSuccess>
          {[
            plural(locale, t.sent, state.sent),
            state.failed ? fmt(t.failed, { count: state.failed }) : null,
          ]
            .filter(Boolean)
            .join(", ")}
        </FormSuccess>
      ) : null}

      <div>
        <button type="submit" disabled={pending} className={button.primary}>
          {pending ? t.sending : t.sendSubmit}
        </button>
      </div>
    </form>
  );
}
