import { Link } from "@/i18n/client";
import { fmt } from "@/i18n/define";
import type { Messages } from "@/i18n/messages";

interface SiteFooterProps {
  t: Messages["nav"];
  links: { href: string; label: string }[];
}

export function SiteFooter({ t, links }: SiteFooterProps) {
  return (
    <footer className="no-print mt-auto bg-brand-primary text-white">
      <div className="papel-picado bg-brand-bg" aria-hidden />
      <div className="mx-auto grid max-w-6xl gap-10 px-6 py-12 sm:grid-cols-[2fr_3fr]">
        <div>
          <p className="font-heading text-3xl">Casa Paris</p>
          <p className="mt-3 max-w-xs text-white/85">{t.footerLine}</p>
          <p className="mt-6 text-sm text-white/75">
            {fmt(t.rights, { year: new Date().getFullYear() })}
          </p>
        </div>
        <nav aria-label={t.footerPlan}>
          <ul className="grid grid-cols-2 gap-x-6 sm:grid-cols-3">
            {[...links, { href: "/vendors/apply", label: t.vendorApply }].map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="flex min-h-11 items-center underline-offset-4 hover:underline"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </footer>
  );
}
