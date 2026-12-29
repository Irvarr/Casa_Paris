"use client";

import { useState } from "react";

import { button, EmptyState } from "@/components/ui";
import { useMessages } from "@/i18n/client";
import { fmt } from "@/i18n/define";
import {
  removeCourtMemberAction,
  reorderCourtMemberAction,
  updateCourtMemberAction,
} from "@/lib/parties/actions";
import { courtRoleLabel } from "@/lib/parties/labels";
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

export function CourtList({
  partyId,
  members,
  roles,
  sponsorships,
}: CourtListProps) {
  const t = useMessages("court");
  const common = useMessages("common");
  const [editingId, setEditingId] = useState<string | null>(null);

  if (members.length === 0) return <EmptyState>{t.empty}</EmptyState>;

  return (
    <ul className="divide-y divide-brand-border rounded-card border border-brand-border">
      {members.map((member, index) => (
        <li key={member.id} className="p-5">
          {editingId === member.id ? (
            <div>
              <CourtMemberForm
                action={updateCourtMemberAction}
                partyId={partyId}
                roles={roles}
                sponsorships={sponsorships}
                member={member}
                submitLabel={common.save}
              />
              <button
                type="button"
                onClick={() => setEditingId(null)}
                className={`${button.quiet} mt-3`}
              >
                {common.done}
              </button>
            </div>
          ) : (
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-lg font-semibold">{member.fullName}</p>
                <p className="text-brand-text-light">
                  {courtRoleLabel(member, roles, sponsorships, t.other)}
                </p>
                {member.email || member.phone ? (
                  <p className="mt-1 text-sm text-brand-text-light">
                    {[member.email, member.phone].filter(Boolean).join(" · ")}
                  </p>
                ) : null}
              </div>

              <div className="flex items-center">
                {(["up", "down"] as const).map((direction) => (
                  <form key={direction} action={reorderCourtMemberAction}>
                    <input type="hidden" name="partyId" value={partyId} />
                    <input type="hidden" name="memberId" value={member.id} />
                    <input type="hidden" name="direction" value={direction} />
                    <button
                      type="submit"
                      disabled={
                        direction === "up"
                          ? index === 0
                          : index === members.length - 1
                      }
                      aria-label={fmt(
                        direction === "up" ? common.moveUp : common.moveDown,
                        { name: member.fullName },
                      )}
                      className={`${button.quiet} disabled:opacity-25`}
                    >
                      {direction === "up" ? "↑" : "↓"}
                    </button>
                  </form>
                ))}
                <button
                  type="button"
                  onClick={() => setEditingId(member.id)}
                  className={button.quiet}
                >
                  {common.edit}
                </button>
                <form action={removeCourtMemberAction}>
                  <input type="hidden" name="partyId" value={partyId} />
                  <input type="hidden" name="memberId" value={member.id} />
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
      ))}
    </ul>
  );
}
