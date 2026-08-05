"use client";

import { useState } from "react";

import {
  removeCourtMemberAction,
  reorderCourtMemberAction,
  updateCourtMemberAction,
} from "@/lib/parties/actions";
import type {
  CourtMember,
  RoleOption,
  SponsorshipOption,
} from "@/lib/parties/queries";

import { CourtMemberForm } from "./court-member-form";

interface CourtListProps {
  partyId: string;
  members: CourtMember[];
  roles: RoleOption[];
  sponsorships: SponsorshipOption[];
}

function roleLabel(
  member: CourtMember,
  roles: RoleOption[],
  sponsorships: SponsorshipOption[],
): string {
  if (member.roleKey === "custom") {
    return member.customRoleLabel ?? "Other";
  }

  const base = roles.find((r) => r.key === member.roleKey)?.label ?? member.roleKey;
  if (!member.sponsorshipCategoryKey) return base;

  const sponsorship =
    sponsorships.find((s) => s.key === member.sponsorshipCategoryKey)?.label ??
    member.sponsorshipCategoryKey;

  return `${base} · ${sponsorship}`;
}

export function CourtList({
  partyId,
  members,
  roles,
  sponsorships,
}: CourtListProps) {
  const [editingId, setEditingId] = useState<string | null>(null);

  if (members.length === 0) {
    return (
      <p className="rounded-brand border border-brand-border bg-brand-surface p-8 text-center text-brand-text-light">
        No one in the court yet. Add your first member below.
      </p>
    );
  }

  return (
    <ul className="flex flex-col gap-3">
      {members.map((member, index) => (
        <li
          key={member.id}
          className="rounded-brand border border-brand-border bg-brand-surface p-5"
        >
          {editingId === member.id ? (
            <div>
              <CourtMemberForm
                action={updateCourtMemberAction}
                partyId={partyId}
                roles={roles}
                sponsorships={sponsorships}
                member={member}
                submitLabel="Save"
              />
              <button
                type="button"
                onClick={() => setEditingId(null)}
                className="mt-3 text-sm text-brand-text-light transition-colors hover:text-brand-accent"
              >
                Done
              </button>
            </div>
          ) : (
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-lg">{member.fullName}</p>
                <p className="mt-1 text-sm text-brand-text-light">
                  {roleLabel(member, roles, sponsorships)}
                </p>
                {member.email || member.phone ? (
                  <p className="mt-1 text-sm text-brand-text-light">
                    {[member.email, member.phone].filter(Boolean).join(" · ")}
                  </p>
                ) : null}
              </div>

              <div className="flex items-center gap-1">
                <form action={reorderCourtMemberAction}>
                  <input type="hidden" name="partyId" value={partyId} />
                  <input type="hidden" name="memberId" value={member.id} />
                  <input type="hidden" name="direction" value="up" />
                  <button
                    type="submit"
                    disabled={index === 0}
                    aria-label={`Move ${member.fullName} up`}
                    className="px-2 py-2 text-brand-text-light transition-colors hover:text-brand-accent disabled:opacity-25"
                  >
                    ↑
                  </button>
                </form>
                <form action={reorderCourtMemberAction}>
                  <input type="hidden" name="partyId" value={partyId} />
                  <input type="hidden" name="memberId" value={member.id} />
                  <input type="hidden" name="direction" value="down" />
                  <button
                    type="submit"
                    disabled={index === members.length - 1}
                    aria-label={`Move ${member.fullName} down`}
                    className="px-2 py-2 text-brand-text-light transition-colors hover:text-brand-accent disabled:opacity-25"
                  >
                    ↓
                  </button>
                </form>
                <button
                  type="button"
                  onClick={() => setEditingId(member.id)}
                  className="px-3 py-2 text-sm text-brand-accent"
                >
                  Edit
                </button>
                <form action={removeCourtMemberAction}>
                  <input type="hidden" name="partyId" value={partyId} />
                  <input type="hidden" name="memberId" value={member.id} />
                  <button
                    type="submit"
                    className="px-3 py-2 text-sm text-brand-text-light transition-colors hover:text-brand-danger"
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
  );
}
