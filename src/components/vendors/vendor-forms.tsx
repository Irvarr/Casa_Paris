"use client";

import type { ComponentProps, ReactNode } from "react";

import { button, field, Field, FormError, label } from "@/components/ui";
import { useFormAction } from "@/components/use-form-action";
import { useMessages } from "@/i18n/client";
import { fmt } from "@/i18n/define";
import { applyVendorAction, sendInquiryAction } from "@/lib/vendors/actions";
import { usStates, vendorCategories } from "@/lib/vendors/categories";

/** A field people never see. Anything in it means a bot filled the form. */
function Trap() {
  return (
    <div className="sr-only" aria-hidden>
      <input name="company_fax" type="text" tabIndex={-1} autoComplete="off" />
    </div>
  );
}

function Checks({
  name,
  legend,
  options,
}: {
  name: string;
  legend: string;
  options: { value: string; label: string; checked?: boolean }[];
}) {
  return (
    <fieldset>
      <legend className={label}>{legend}</legend>
      <div className="mt-1.5 flex flex-wrap gap-x-6">
        {options.map((option) => (
          <label key={option.value} className="flex min-h-11 items-center gap-2.5">
            <input
              type="checkbox"
              name={name}
              value={option.value}
              defaultChecked={option.checked}
              className="size-5 accent-brand-primary"
            />
            {option.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function Optional({ children }: { children: ReactNode }) {
  const t = useMessages("common");
  return (
    <>
      {children} <span className="font-normal text-brand-text-light">({t.optional.toLowerCase()})</span>
    </>
  );
}

function OptionalField({
  id,
  text,
  ...input
}: { id: string; text: string } & ComponentProps<"input">) {
  return (
    <div>
      <label htmlFor={id} className={label}>
        <Optional>{text}</Optional>
      </label>
      <input id={id} name={id} className={`${field} mt-1.5`} {...input} />
    </div>
  );
}

function Done({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div role="status" className="rounded-card bg-brand-secondary p-6">
      <h2 className="text-2xl">{title}</h2>
      <p className="mt-2">{children}</p>
    </div>
  );
}

export function ApplyForm() {
  const t = useMessages("vendors");
  const { state, pending, form } = useFormAction(applyVendorAction);
  if (state.ok) return <Done title={t.applied}>{t.appliedBody}</Done>;

  return (
    <form {...form} className="grid gap-5">
      <Trap />
      <Field id="name" label={t.businessName}>
        <input id="name" name="name" required maxLength={80} autoComplete="organization" className={field} />
      </Field>
      <Field id="category" label={t.category}>
        <select id="category" name="category" required defaultValue="" className={field}>
          <option value="" disabled>
            {t.choose}
          </option>
          {vendorCategories.map(({ key }) => (
            <option key={key} value={key}>
              {t.categories[key]}
            </option>
          ))}
        </select>
      </Field>
      <div className="grid gap-5 sm:grid-cols-[2fr_1fr]">
        <Field id="city" label={t.city}>
          <input id="city" name="city" required maxLength={60} autoComplete="address-level2" className={field} />
        </Field>
        <Field id="state" label={t.state}>
          <select id="state" name="state" required defaultValue="" autoComplete="address-level1" className={field}>
            <option value="" disabled>
              {t.choose}
            </option>
            {usStates.map((state) => (
              <option key={state}>{state}</option>
            ))}
          </select>
        </Field>
      </div>
      <Field id="about" label={t.about} hint={t.aboutHint}>
        <textarea id="about" name="about" required minLength={40} maxLength={900} rows={5} className={field} />
      </Field>
      <Checks
        name="languages"
        legend={t.languagesField}
        options={[
          { value: "es", label: "Español" },
          { value: "en", label: "English" },
        ]}
      />
      <Checks
        name="eventTypes"
        legend={t.eventsField}
        options={[
          { value: "quinceanera", label: t.events.quinceanera, checked: true },
          { value: "wedding", label: t.events.wedding, checked: true },
        ]}
      />
      <OptionalField id="website" text={t.websiteField} inputMode="url" autoComplete="url" maxLength={300} />
      <div className="grid gap-5 sm:grid-cols-2">
        <OptionalField id="instagram" text={t.instagram} placeholder="@" maxLength={120} />
        <OptionalField id="phone" text={t.publicPhone} type="tel" maxLength={30} />
      </div>
      <div className="grid gap-5 border-t border-brand-border pt-5 sm:grid-cols-2">
        <Field id="contactName" label={t.contactName}>
          <input id="contactName" name="contactName" required maxLength={80} autoComplete="name" className={field} />
        </Field>
        <Field id="contactEmail" label={t.contactEmail} hint={t.contactHint}>
          <input id="contactEmail" name="contactEmail" type="email" required autoComplete="email" className={field} />
        </Field>
      </div>
      <FormError>{state.error}</FormError>
      <button type="submit" disabled={pending} className={`${button.primary} justify-self-start`}>
        {pending ? t.sending : t.apply}
      </button>
    </form>
  );
}

export function InquiryForm({ vendorId, name }: { vendorId: string; name: string }) {
  const t = useMessages("vendors");
  const common = useMessages("common");
  const { state, pending, form } = useFormAction(sendInquiryAction);
  if (state.ok) return <Done title={t.sentTitle}>{fmt(t.sentBody, { name })}</Done>;

  return (
    <form {...form} className="grid gap-5">
      <input type="hidden" name="vendorId" value={vendorId} />
      <Trap />
      <Field id="name" label={t.yourName}>
        <input id="name" name="name" required maxLength={80} autoComplete="name" className={field} />
      </Field>
      <Field id="email" label={t.yourEmail}>
        <input id="email" name="email" type="email" required autoComplete="email" className={field} />
      </Field>
      <OptionalField id="phone" text={t.yourPhone} type="tel" autoComplete="tel" maxLength={30} />
      <div className="grid items-end gap-5 sm:grid-cols-2">
        <Field id="eventType" label={t.eventType}>
          <select id="eventType" name="eventType" className={field}>
            <option value="quinceanera">{common.quinceanera}</option>
            <option value="wedding">{common.wedding}</option>
          </select>
        </Field>
        <OptionalField id="eventDate" text={t.eventDate} type="date" />
      </div>
      <Field id="message" label={t.message} hint={t.messageHint}>
        <textarea id="message" name="message" required minLength={10} maxLength={1500} rows={4} className={field} />
      </Field>
      <FormError>{state.error}</FormError>
      <button type="submit" disabled={pending} className={`${button.accent} justify-self-start`}>
        {pending ? t.sending : t.send}
      </button>
    </form>
  );
}
