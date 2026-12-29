interface LabelOption {
  key: string;
  label: string;
}

/** "Padrino / madrina · Tiara", or the custom name the owner typed. */
export function courtRoleLabel(
  member: {
    roleKey: string;
    customRoleLabel: string | null;
    sponsorshipCategoryKey: string | null;
  },
  roles: LabelOption[],
  sponsorships: LabelOption[],
  otherLabel: string,
): string {
  if (member.roleKey === "custom") return member.customRoleLabel ?? otherLabel;

  const role =
    roles.find((r) => r.key === member.roleKey)?.label ?? member.roleKey;
  if (!member.sponsorshipCategoryKey) return role;

  const sponsorship =
    sponsorships.find((s) => s.key === member.sponsorshipCategoryKey)?.label ??
    member.sponsorshipCategoryKey;
  return `${role} · ${sponsorship}`;
}
