import type { Metadata } from "next";
import type { ReactNode } from "react";

import { AdminNav } from "@/components/admin/admin-nav";
import { button } from "@/components/ui";
import { Link } from "@/i18n/client";
import { requireAdmin } from "@/lib/admin/require";
import { logoutAction } from "@/lib/auth/actions";

export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
};

/** In English only: it's for the shop's own team. */
export default async function AdminLayout({ children }: { children: ReactNode }) {
  const user = await requireAdmin();
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="border-b border-brand-border">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-x-6 px-6 py-3">
          <Link href="/" className="font-heading text-2xl text-brand-primary">
            Casa Paris
          </Link>
          <AdminNav />
          <form action={logoutAction} className="flex items-center text-sm">
            <span className="hidden px-3 text-brand-text-light lg:inline">{user.email}</span>
            <button type="submit" className={button.quiet}>
              Sign out
            </button>
          </form>
        </div>
      </header>
      <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-10">{children}</main>
    </div>
  );
}
