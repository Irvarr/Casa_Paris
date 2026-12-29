"use client";

import { useState } from "react";

import { button, field, Field, FormError, label } from "@/components/ui";
import type { FormActionProps } from "@/components/use-form-action";
import { useMessages } from "@/i18n/client";
import type { RegistryItemView } from "@/lib/registry/queries";

interface ItemFieldsProps {
  partyId: string;
  item?: RegistryItemView;
  court: { id: string; fullName: string }[];
  sponsorships: { key: string; label: string }[];
  form: FormActionProps;
  pending: boolean;
  error?: string;
  submitLabel: string;
}

const choice =
  "flex cursor-pointer items-start gap-3 rounded-brand border border-brand-border bg-brand-bg p-4 has-checked:border-brand-primary has-checked:bg-brand-secondary";

export function ItemFields({
  partyId,
  item,
  court,
  sponsorships,
  form,
  pending,
  error,
  submitLabel,
}: ItemFieldsProps) {
  const t = useMessages("registry");
  const common = useMessages("common");
  const [kind, setKind] = useState<string>(item?.kind ?? "in_person");
  const id = item?.id ?? "new";

  return (
    <form {...form} className="flex flex-col gap-5">
      <input type="hidden" name="partyId" value={partyId} />
      {item ? <input type="hidden" name="itemId" value={item.id} /> : null}

      {kind === "product" ? (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <input type="hidden" name="kind" value="product" />
          <p>{t.fromShop}</p>
          <button
            type="button"
            onClick={() => setKind("in_person")}
            className={button.link}
          >
            {t.shopRemove}
          </button>
        </div>
      ) : (
        <fieldset>
          <legend className={label}>{t.kind}</legend>
          <div className="mt-1.5 grid gap-3 sm:grid-cols-2">
            {(
              [
                ["in_person", t.kindInPerson, t.kindInPersonHint],
                ["link", t.kindLink, t.kindLinkHint],
              ] as const
            ).map(([value, title, hint]) => (
              <label key={value} className={choice}>
                <input
                  type="radio"
                  name="kind"
                  value={value}
                  checked={kind === value}
                  onChange={() => setKind(value)}
                  className="mt-0.5 size-5 shrink-0 accent-brand-primary"
                />
                <span>
                  <span className="font-semibold">{title}</span>
                  <span className="mt-0.5 block text-sm text-brand-text-light">
                    {hint}
                  </span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>
      )}

      <Field id={`title-${id}`} label={t.itemName}>
        <input
          id={`title-${id}`}
          name="title"
          required
          maxLength={140}
          defaultValue={item?.title}
          placeholder={t.itemNamePlaceholder}
          className={field}
        />
      </Field>

      {kind === "link" ? (
        <Field id={`url-${id}`} label={t.url}>
          <input
            id={`url-${id}`}
            name="externalUrl"
            type="url"
            required
            maxLength={2000}
            defaultValue={item?.externalUrl ?? ""}
            placeholder="https://"
            className={field}
          />
        </Field>
      ) : null}

      <Field id={`description-${id}`} label={t.itemDescription}>
        <textarea
          id={`description-${id}`}
          name="description"
          rows={2}
          maxLength={800}
          defaultValue={item?.description ?? ""}
          placeholder={t.itemDescriptionPlaceholder}
          className={field}
        />
      </Field>

      <div className="grid gap-5 sm:grid-cols-2">
        {kind === "product" ? null : (
          <Field id={`price-${id}`} label={t.price} hint={t.priceHint}>
            <input
              id={`price-${id}`}
              name="price"
              inputMode="decimal"
              maxLength={12}
              defaultValue={
                item?.priceCents ? (item.priceCents / 100).toString() : ""
              }
              placeholder="$"
              className={field}
            />
          </Field>
        )}
        <Field
          id={`quantity-${id}`}
          label={kind === "in_person" ? t.shares : t.quantity}
        >
          <input
            id={`quantity-${id}`}
            name="quantity"
            type="number"
            min={1}
            max={99}
            required
            defaultValue={item?.quantity ?? 1}
            className={field}
          />
        </Field>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field id={`assigned-${id}`} label={t.assign}>
          <select
            id={`assigned-${id}`}
            name="assigned"
            defaultValue={item?.assigned?.id ?? ""}
            className={field}
          >
            <option value="">{t.assignNone}</option>
            {court.map((member) => (
              <option key={member.id} value={member.id}>
                {member.fullName}
              </option>
            ))}
          </select>
        </Field>
        {item ? null : (
          <Field id={`sponsorship-${id}`} label={t.sponsorship}>
            <select
              id={`sponsorship-${id}`}
              name="sponsorshipKey"
              defaultValue=""
              className={field}
            >
              <option value="">{t.sponsorshipNone}</option>
              {sponsorships.map((option) => (
                <option key={option.key} value={option.key}>
                  {option.label}
                </option>
              ))}
            </select>
          </Field>
        )}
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
