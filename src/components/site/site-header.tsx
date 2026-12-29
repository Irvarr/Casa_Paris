"use client";

import { usePathname } from "next/navigation";
import { useRef } from "react";

import { button } from "@/components/ui";
import { Link } from "@/i18n/client";
import { stripLocale } from "@/i18n/config";

import { LanguageSwitch } from "./language-switch";

interface SiteHeaderProps {
  links: { href: string; label: string }[];
  labels: { menu: string; start: string };
}

export function SiteHeader({ links, labels }: SiteHeaderProps) {
  const pathname = stripLocale(usePathname());
  const menu = useRef<HTMLDetailsElement>(null);
  const closeMenu = () => menu.current?.removeAttribute("open");

  const items = links.map((link) => {
    const current = pathname === link.href || pathname.startsWith(`${link.href}/`);
    return (
      <li key={link.href}>
        <Link
          href={link.href}
          onClick={closeMenu}
          aria-current={current ? "page" : undefined}
          className="flex min-h-11 items-center rounded-full px-3 whitespace-nowrap transition-colors hover:bg-brand-secondary aria-[current=page]:font-semibold aria-[current=page]:text-brand-accent"
        >
          {link.label}
        </Link>
      </li>
    );
  });

  return (
    <header className="no-print sticky top-0 z-30 border-b border-brand-border bg-brand-bg">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-2 sm:px-6">
        <Link href="/" className="font-heading text-2xl font-semibold whitespace-nowrap text-brand-primary">
          Casa Paris
        </Link>

        <nav aria-label={labels.menu} className="hidden lg:block">
          <ul className="flex items-center">{items}</ul>
        </nav>

        <div className="flex items-center gap-1">
          <LanguageSwitch />
          <div className="hidden sm:block">
            <Link href="/dashboard" className={button.accent}>
              {labels.start}
            </Link>
          </div>

          <details ref={menu} className="group lg:hidden">
            <summary className="flex min-h-11 cursor-pointer list-none items-center rounded-full border border-brand-border px-4 [&::-webkit-details-marker]:hidden">
              {labels.menu}
            </summary>
            <nav
              aria-label={labels.menu}
              className="absolute inset-x-0 top-full border-b border-brand-border bg-brand-bg px-4 py-4 shadow-lg"
            >
              <ul className="flex flex-col">{items}</ul>
              <div className="mt-3 sm:hidden">
                <Link
                  href="/dashboard"
                  onClick={closeMenu}
                  className={`${button.accent} w-full`}
                >
                  {labels.start}
                </Link>
              </div>
            </nav>
          </details>
        </div>
      </div>
    </header>
  );
}
