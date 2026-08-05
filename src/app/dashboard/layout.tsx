import Link from "next/link";
import { redirect } from "next/navigation";

import { logoutAction } from "@/lib/auth/actions";
import { getSession } from "@/lib/auth/session";

/**
 * The auth boundary for everything under /dashboard.
 *
 * Enforced in a server layout rather than middleware: session lookup hashes
 * the cookie with node:crypto and hits Postgres, neither of which belongs in
 * the edge runtime.
 */
export default async function DashboardLayout({
  children,
}: LayoutProps<"/dashboard">) {
  const session = await getSession();
  if (!session) redirect("/login");

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="border-b border-brand-border">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-6 py-4">
          <Link href="/dashboard" className="text-lg">
            Casa Paris
          </Link>
          <div className="flex items-center gap-4 text-sm">
            <span className="hidden text-brand-text-light sm:inline">
              {session.email}
            </span>
            <form action={logoutAction}>
              <button
                type="submit"
                className="text-brand-text-light transition-colors hover:text-brand-accent"
              >
                Sign out
              </button>
            </form>
          </div>
        </div>
      </header>
      <div className="flex-1">{children}</div>
    </div>
  );
}
