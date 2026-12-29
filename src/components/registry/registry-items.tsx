"use client";

import Image from "next/image";
import { useActionState, useState } from "react";

import { CopyButton, WhatsAppLink } from "@/components/share";
import { button, EmptyState, field, FormError } from "@/components/ui";
import { useFormAction } from "@/components/use-form-action";
import { useLocale, useMessages } from "@/i18n/client";
import { fmt, plural } from "@/i18n/define";
import { formatMoney } from "@/i18n/format";
import type { ActionState } from "@/lib/parties/actions";
import {
  addRegistryItemAction,
  emailSponsorAction,
  markCoveredAction,
  releaseClaimAction,
  removeRegistryItemAction,
  toggleItemHiddenAction,
  updateRegistryItemAction,
} from "@/lib/registry/actions";
import type { RegistryItemView } from "@/lib/registry/queries";
import type { ProductCard } from "@/lib/shop/queries";

import { ItemFields } from "./item-fields";
import { ProductChoice } from "./product-choice";

export interface ClaimView {
  id: string;
  itemId: string;
  status: string;
  sponsorName: string;
  sponsorEmail: string | null;
  message: string | null;
  orderName: string | null;
  isDuplicate: boolean;
  quantity: number;
  /** From Shopify; null for gifts paid any other way. */
  paidUnits: number | null;
  hoursLeft: number;
  thanked: boolean;
}

interface SharedProps {
  partyId: string;
  eventName: string;
  court: { id: string; fullName: string }[];
  sponsorships: { key: string; label: string }[];
  products: ProductCard[];
  /** Public page for one item is `${registryUrl}/${item.id}`. */
  registryUrl: string;
  whatsapp: { named: string; unnamed: string };
  canEmail: boolean;
  /** Links to an unpublished page would only show guests an error. */
  isPublished: boolean;
}

export function RegistryItems({
  items,
  claims,
  emptyText,
  ...shared
}: SharedProps & {
  items: RegistryItemView[];
  claims: ClaimView[];
  emptyText: string;
}) {
  if (items.length === 0) return <EmptyState>{emptyText}</EmptyState>;
  return (
    <ul className="divide-y divide-brand-border rounded-card border border-brand-border">
      {items.map((item) => (
        <ItemRow
          key={item.id}
          item={item}
          claims={claims.filter((claim) => claim.itemId === item.id)}
          {...shared}
        />
      ))}
    </ul>
  );
}

function ItemRow({
  item,
  claims,
  ...shared
}: SharedProps & { item: RegistryItemView; claims: ClaimView[] }) {
  const t = useMessages("registry");
  const common = useMessages("common");
  const locale = useLocale();
  const [editing, setEditing] = useState(false);
  const [removeState, removeAction] = useActionState<ActionState, FormData>(
    removeRegistryItemAction,
    {},
  );

  const full = item.claimedQuantity >= item.quantity;
  const status = full
    ? t.taken
    : item.claimedQuantity > 0
      ? fmt(t.partly, { claimed: item.claimedQuantity, total: item.quantity })
      : t.open;
  const link = `${shared.registryUrl}/${item.id}`;
  const suited = item.sponsorshipKey
    ? shared.products.filter((p) => p.sponsorshipKeys.includes(item.sponsorshipKey!))
    : [];
  const source =
    item.kind === "product" ? t.fromShop : item.kind === "link" ? t.offsite : t.inPerson;

  return (
    <li className="p-5">
      <div className="flex gap-4">
        {item.product?.image ? (
          <Image
            src={item.product.image}
            alt=""
            width={72}
            height={72}
            className="size-18 shrink-0 rounded-brand object-cover"
          />
        ) : null}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <h3 className="text-xl">{item.title}</h3>
            <span
              className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                full
                  ? "bg-brand-primary text-white"
                  : "bg-brand-secondary text-brand-primary"
              }`}
            >
              {status}
            </span>
            {item.isHidden ? (
              <span className="rounded-full bg-brand-warning/10 px-2.5 py-0.5 text-xs font-semibold text-brand-warning">
                {t.hidden}
              </span>
            ) : null}
          </div>
          <p className="mt-0.5 text-sm text-brand-text-light">
            {[
              item.priceCents
                ? formatMoney(item.priceCents, locale, item.currency)
                : null,
              item.product?.variantTitle,
              source,
              item.assigned ? fmt(t.savedFor, { name: item.assigned.fullName }) : null,
            ]
              .filter(Boolean)
              .join(" · ")}
          </p>
          {item.description ? (
            <p className="mt-1 text-sm text-brand-text-light">{item.description}</p>
          ) : null}
          {item.product && !item.product.available && !full ? (
            <p className="mt-1 text-sm font-semibold text-brand-danger">{t.soldOut}</p>
          ) : null}
        </div>
      </div>

      {claims.length > 0 ? (
        <ul className="mt-3 flex flex-col gap-2">
          {claims.map((claim) => (
            <ClaimRow key={claim.id} partyId={shared.partyId} claim={claim} />
          ))}
        </ul>
      ) : null}

      {editing ? (
        <div className="mt-5 rounded-card bg-brand-surface p-5">
          <EditItem item={item} onDone={() => setEditing(false)} {...shared} />
        </div>
      ) : (
        <div className="-ml-3 mt-2 flex flex-wrap items-center">
          {full || item.isHidden || !shared.isPublished ? null : (
            <>
              <WhatsAppLink
                compact
                text={fmt(
                  item.assigned ? shared.whatsapp.named : shared.whatsapp.unnamed,
                  {
                    name: item.assigned?.fullName ?? "",
                    item: item.title,
                    event: shared.eventName,
                    url: link,
                  },
                )}
              />
              <CopyButton value={link} />
              {shared.canEmail && item.assigned?.email ? (
                <EmailSponsor
                  partyId={shared.partyId}
                  itemId={item.id}
                  name={item.assigned.fullName}
                />
              ) : null}
            </>
          )}
          <button
            type="button"
            onClick={() => setEditing(true)}
            className={button.quiet}
          >
            {common.edit}
          </button>
          <form action={toggleItemHiddenAction}>
            <input type="hidden" name="partyId" value={shared.partyId} />
            <input type="hidden" name="itemId" value={item.id} />
            <button type="submit" className={button.quiet}>
              {item.isHidden ? t.show : t.hide}
            </button>
          </form>
          <form action={removeAction}>
            <input type="hidden" name="partyId" value={shared.partyId} />
            <input type="hidden" name="itemId" value={item.id} />
            <button
              type="submit"
              className={`${button.quiet} hover:text-brand-danger`}
            >
              {common.remove}
            </button>
          </form>
        </div>
      )}
      <FormError>{removeState.error}</FormError>

      {full || editing ? null : (
        <div className="mt-1 flex flex-col gap-1">
          {item.kind === "product" || item.claimedQuantity > 0 ? null : (
            <ProductChoice
              partyId={shared.partyId}
              itemId={item.id}
              products={suited}
            />
          )}
          <MarkCovered
            partyId={shared.partyId}
            itemId={item.id}
            defaultName={item.assigned?.fullName ?? ""}
          />
        </div>
      )}
    </li>
  );
}

function ClaimRow({ partyId, claim }: { partyId: string; claim: ClaimView }) {
  const t = useMessages("registry");
  const common = useMessages("common");
  const locale = useLocale();
  const [confirming, setConfirming] = useState(false);

  const status =
    claim.status === "reserved"
      ? plural(locale, t.claimReserved, claim.hoursLeft)
      : claim.status === "confirmed"
        ? t.claimConfirmed
        : t.claimPurchased;

  return (
    <li className="rounded-brand bg-brand-secondary px-4 py-2.5 text-sm">
      <div className="flex flex-wrap items-center justify-between gap-x-4">
        <p>
          <span className="font-semibold">{claim.sponsorName}</span>
          {" · "}
          {status}
          {claim.orderName ? ` · ${fmt(t.claimOrder, { name: claim.orderName })}` : ""}
        </p>
        {confirming ? (
          <form action={releaseClaimAction} className="flex flex-wrap items-center gap-1">
            <input type="hidden" name="partyId" value={partyId} />
            <input type="hidden" name="claimId" value={claim.id} />
            <span>{fmt(t.releaseConfirm, { name: claim.sponsorName })}</span>
            <button type="submit" className={`${button.quiet} text-brand-danger`}>
              {t.release}
            </button>
            <button
              type="button"
              onClick={() => setConfirming(false)}
              className={button.quiet}
            >
              {common.cancel}
            </button>
          </form>
        ) : (
          <button
            type="button"
            onClick={() => setConfirming(true)}
            className={button.quiet}
          >
            {t.release}
          </button>
        )}
      </div>
      {claim.isDuplicate ? (
        <p className="font-semibold text-brand-danger">{t.claimDuplicate}</p>
      ) : (claim.paidUnits ?? 0) > claim.quantity ? (
        <p className="font-semibold text-brand-danger">
          {fmt(t.claimExtra, { paid: claim.paidUnits ?? 0, needed: claim.quantity })}
        </p>
      ) : null}
    </li>
  );
}

function MarkCovered({
  partyId,
  itemId,
  defaultName,
}: {
  partyId: string;
  itemId: string;
  defaultName: string;
}) {
  const t = useMessages("registry");
  const { state, pending, form } = useFormAction<ActionState>(markCoveredAction);
  return (
    <details>
      <summary
        className={`${button.link} inline-flex min-h-10 list-none items-center [&::-webkit-details-marker]:hidden`}
      >
        {t.markCovered}
      </summary>
      <form
        {...form}
        className="mt-2 flex flex-wrap items-end gap-3"
        key={state.at ?? 0}
      >
        <input type="hidden" name="partyId" value={partyId} />
        <input type="hidden" name="itemId" value={itemId} />
        <div className="grow sm:max-w-xs">
          <label htmlFor={`covered-${itemId}`} className="text-sm font-semibold">
            {t.markCoveredName}
          </label>
          <input
            id={`covered-${itemId}`}
            name="sponsorName"
            required
            maxLength={120}
            defaultValue={defaultName}
            className={`${field} mt-1`}
          />
        </div>
        <button type="submit" disabled={pending} className={button.secondary}>
          {t.markCoveredSubmit}
        </button>
        <FormError>{state.error}</FormError>
      </form>
    </details>
  );
}

function EmailSponsor({
  partyId,
  itemId,
  name,
}: {
  partyId: string;
  itemId: string;
  name: string;
}) {
  const t = useMessages("registry");
  const [state, action, pending] = useActionState<ActionState, FormData>(
    emailSponsorAction,
    {},
  );
  return (
    <form action={action} className="flex items-center">
      <input type="hidden" name="partyId" value={partyId} />
      <input type="hidden" name="itemId" value={itemId} />
      <button type="submit" disabled={pending || state.ok} className={button.quiet}>
        {state.ok ? t.emailAsked : fmt(t.emailAsk, { name })}
      </button>
      <FormError>{state.error}</FormError>
    </form>
  );
}

function EditItem({
  item,
  onDone,
  partyId,
  court,
  sponsorships,
}: SharedProps & { item: RegistryItemView; onDone: () => void }) {
  const common = useMessages("common");
  const { state, pending, form } = useFormAction<ActionState>(async (previous, formData) => {
    const next = await updateRegistryItemAction(previous, formData);
    if (next.ok) onDone();
    return next;
  });
  return (
    <>
      <ItemFields
        partyId={partyId}
        item={item}
        court={court}
        sponsorships={sponsorships}
        form={form}
        pending={pending}
        error={state.error}
        submitLabel={common.save}
      />
      <button type="button" onClick={onDone} className={`${button.quiet} mt-2`}>
        {common.cancel}
      </button>
    </>
  );
}

export function AddItem({
  partyId,
  court,
  sponsorships,
}: Pick<SharedProps, "partyId" | "court" | "sponsorships">) {
  const t = useMessages("registry");
  const { state, pending, form } = useFormAction<ActionState>(addRegistryItemAction);
  return (
    <ItemFields
      key={state.at ?? 0}
      partyId={partyId}
      court={court}
      sponsorships={sponsorships}
      form={form}
      pending={pending}
      error={state.error}
      submitLabel={t.addSubmit}
    />
  );
}
