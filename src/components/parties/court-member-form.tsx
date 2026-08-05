"use client";

import { useActionState, useState } from "react";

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

const field =
  "min-h-[52px] w-full rounded-brand border border-brand-border bg-brand-bg px-4 py-3 outline-none focus:border-brand-primary";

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
        <div>
          <label htmlFor={`name-${id}`} className="text-sm text-brand-text-light">
            Name
          </label>
          <input
            id={`name-${id}`}
            name="fullName"
            required
            maxLength={120}
            defaultValue={member?.fullName}
            className={`${field} mt-2`}
          />
        </div>

        <div>
          <label htmlFor={`role-${id}`} className="text-sm text-brand-text-light">
            Role
          </label>
          <select
            id={`role-${id}`}
            name="roleKey"
            value={roleKey}
            onChange={(event) => setRoleKey(event.target.value)}
            className={`${field} mt-2`}
          >
            {roles.map((option) => (
              <option key={option.key} value={option.key}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {showCustomLabel ? (
        <div>
          <label
            htmlFor={`custom-${id}`}
            className="text-sm text-brand-text-light"
          >
            Role name
          </label>
          <input
            id={`custom-${id}`}
            name="customRoleLabel"
            maxLength={80}
            defaultValue={member?.customRoleLabel ?? ""}
            placeholder="Cake table attendant"
            className={`${field} mt-2`}
          />
        </div>
      ) : null}

      {showSponsorship ? (
        <div>
          <label
            htmlFor={`sponsor-${id}`}
            className="text-sm text-brand-text-light"
          >
            Sponsoring
          </label>
          <select
            id={`sponsor-${id}`}
            name="sponsorshipCategoryKey"
            defaultValue={member?.sponsorshipCategoryKey ?? ""}
            className={`${field} mt-2`}
          >
            <option value="">Not assigned yet</option>
            {sponsorships.map((option) => (
              <option key={option.key} value={option.key}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor={`email-${id}`}
            className="text-sm text-brand-text-light"
          >
            Email
          </label>
          <input
            id={`email-${id}`}
            name="email"
            type="email"
            defaultValue={member?.email ?? ""}
            placeholder="Optional"
            className={`${field} mt-2`}
          />
        </div>
        <div>
          <label
            htmlFor={`phone-${id}`}
            className="text-sm text-brand-text-light"
          >
            Phone
          </label>
          <input
            id={`phone-${id}`}
            name="phone"
            maxLength={40}
            defaultValue={member?.phone ?? ""}
            placeholder="Optional"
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
