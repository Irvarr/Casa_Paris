import type { ReactNode } from "react";

import { Link } from "@/i18n/client";

/** Back link, title and intro shared by every page about one event. */
export function PartyHeader({
  party,
  title,
  children,
}: {
  party: { id: string; name: string };
  title: string;
  children?: ReactNode;
}) {
  return (
    <div className="no-print">
      <Link
        href={`/dashboard/parties/${party.id}`}
        className="text-sm text-brand-text-light transition-colors hover:text-brand-accent"
      >
        ← {party.name}
      </Link>
      <h1 className="mt-3 text-4xl">{title}</h1>
      {children ? (
        <div className="mt-3 max-w-2xl text-brand-text-light">{children}</div>
      ) : null}
    </div>
  );
}
