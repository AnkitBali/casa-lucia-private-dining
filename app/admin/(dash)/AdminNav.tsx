"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

/** Sidebar on desktop, a scrolling row of pills on phones. */
export default function AdminNav({ items }: { items: { href: string; title: string; badge?: number }[] }) {
  const path = usePathname();
  return (
    <nav aria-label="Dashboard" className="overflow-x-auto px-3 pb-3 md:overflow-visible md:px-4 md:pb-0">
      <ul className="flex gap-1.5 md:flex-col md:gap-0.5">
        {items.map(({ href, title, badge }) => {
          // Enquiries stays highlighted on its detail pages.
          const active = path === href || (href === "/admin/enquiries" && path.startsWith(href));
          return (
            <li key={href} className="shrink-0">
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={`flex items-center justify-between whitespace-nowrap rounded-full px-3.5 py-2 text-sm transition md:rounded-lg md:px-3 md:py-2.5 ${
                  active ? "bg-terracotta-dark text-cream" : "text-cream/85 hover:bg-cream/10 hover:text-cream"
                }`}
              >
                {title}
                {!!badge && (
                  <span className="ml-2 inline-grid min-w-5 place-items-center rounded-full bg-cream px-1.5 text-xs font-semibold text-charcoal">
                    {badge}
                    <span className="sr-only"> new</span>
                  </span>
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
