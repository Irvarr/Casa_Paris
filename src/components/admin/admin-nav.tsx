"use client";

import { usePathname } from "next/navigation";

import { Link } from "@/i18n/client";

const links = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/content", label: "Content" },
  { href: "/admin/vendors", label: "Vendors" },
  { href: "/admin/shop", label: "Shop and gifts" },
];

export function AdminNav() {
  const path = usePathname().replace(/^\/(en|es)(?=\/)/, "");
  return (
    <nav aria-label="Admin" className="order-last w-full sm:order-none sm:w-auto">
      <ul className="flex flex-wrap gap-x-5">
        {links.map(({ href, label }) => {
          const active = href === "/admin" ? path === href : path.startsWith(href);
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={`inline-flex min-h-11 items-center underline-offset-8 ${
                  active ? "font-semibold text-brand-accent underline" : "hover:underline"
                }`}
              >
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
