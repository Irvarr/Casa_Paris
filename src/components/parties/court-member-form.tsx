"use client";

import { useActionState, useState } from "react";

import { button, field, Field, FormError } from "@/components/ui";
import { useMessages } from "@/i18n/client";
import type { ActionState } from "@/lib/parties/actions";
import type {
  CourtMember,
  RoleOption,
  SponsorshipOption,
} from "@/lib/parties/queries";

type MemberAction = (
  state: ActionState,
  formData: FormData,
) => Promise<ActionState>;

interface CourtMemberFormProps {
  action: MemberAction;
  partyId: string;
  roles: RoleOption[];
  sponsorships: SponsorshipOption[];
  member?: CourtMember;
  submitLabel: string;
}

export function CourtMemberForm({
  action,
  partyId,
  roles,
  sponsorships,
  member,
  submitLabel,
}: CourtMemberFormProps) {
  const [state, formAction, pending] = useActionState<ActionState, FormData>(
    action,
    {},
  );

  /**
   * On the "add someone" form, remount the fields after each successful add so
   * the next entry starts blank instead of inheriting the previous person's
   * name and role. The edit form keeps a stable key — there, the values are
   * the record.
   */
  const formKey = member ? member.id : (state.at ?? 0);

  return (
    <Fields
      key={formKey}
      formAction={formAction}
      pending={pending}
      error={state.error}
      partyId={partyId}
      roles={roles}
      sponsorships={sponsorships}
      member={member}
      submitLabel={submitLabel}
    />
  );
}

interface FieldsProps {
  formAction: (formData: FormData) => void;
  pending: boolean;
  error?: string;
  partyId: string;
  roles: RoleOption[];
  sponsorships: SponsorshipOption[];
  member?: CourtMember;
  submitLabel: string;
}

function Fields({
  formAction,
  pending,
  error,
  partyId,
  roles,
  sponsorships,
  member,
  submitLabel,
}: FieldsProps) {
  const t = useMessages("court");
  const common = useMessages("common");
  const [roleKey, setRoleKey] = useState(member?.roleKey ?? roles[0]?.key ?? "");
  const id = member?.id ?? "new";

  const role = roles.find((r) => r.key === roleKey);
  // Sponsorship and custom-label inputs appear only for the roles that use
  // them, which is why the catalog carries these flags.
  const showSponsorship = role?.supportsSponsorship ?? false;
  const showCustomLabel = roleKey === "custom";

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <input type="hidden" name="partyId" value={partyId} />
      {member ? (
        <input type="hidden" name="memberId" value={member.id} />
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <Field id={`name-${id}`} label={t.name}>
          <input
            id={`name-${id}`}
            name="fullName"
            required
            maxLength={120}
            defaultValue={member?.fullName}
            className={field}
          />
        </Field>
        <Field id={`role-${id}`} label={t.role}>
          <select
            id={`role-${id}`}
            name="roleKey"
            value={roleKey}
            onChange={(event) => setRoleKey(event.target.value)}
            className={field}
          >
            {roles.map((option) => (
              <option key={option.key} value={option.key}>
                {option.label}
              </option>
            ))}
          </select>
        </Field>
      </div>

      {showCustomLabel ? (
        <Field id={`custom-${id}`} label={t.customRole}>
          <input
            id={`custom-${id}`}
            name="customRoleLabel"
            maxLength={80}
            defaultValue={member?.customRoleLabel ?? ""}
            placeholder={t.customRolePlaceholder}
            className={field}
          />
        </Field>
      ) : null}

      {showSponsorship ? (
        <Field id={`sponsor-${id}`} label={t.sponsoring}>
          <select
            id={`sponsor-${id}`}
            name="sponsorshipCategoryKey"
            defaultValue={member?.sponsorshipCategoryKey ?? ""}
            className={field}
          >
            <option value="">{t.notAssigned}</option>
            {sponsorships.map((option) => (
              <option key={option.key} value={option.key}>
                {option.label}
              </option>
            ))}
          </select>
        </Field>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <Field id={`email-${id}`} label={t.email}>
          <input
            id={`email-${id}`}
            name="email"
            type="email"
            defaultValue={member?.email ?? ""}
            placeholder={common.optional}
            className={field}
          />
        </Field>
        <Field id={`phone-${id}`} label={t.phone}>
          <input
            id={`phone-${id}`}
            name="phone"
            type="tel"
            maxLength={40}
            defaultValue={member?.phone ?? ""}
            placeholder={common.optional}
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
