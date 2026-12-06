import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/lib/adminSession";
import { sections } from "@/lib/adminSections";
import { enquiryCounts } from "@/lib/enquiries";
import { logout } from "../actions";
import AdminNav from "./AdminNav";

export const metadata: Metadata = {
  title: { default: "Dashboard | Casa Lucia", template: "%s | Casa Lucia Dashboard" },
  robots: { index: false, follow: false },
  openGraph: {
    type: "website",
    siteName: "Casa Lucia Ristorante",
    title: "Casa Lucia Dashboard",
    description: "Edit the private dining page and manage enquiries in one place.",
    // Named explicitly: setting openGraph here replaces the inherited file-based image.
    images: [{ url: "/admin/opengraph-image.jpg", width: 1200, height: 630, alt: "Casa Lucia dashboard: edit the private dining page and manage enquiries" }],
  },
};

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  const nav = sections.map(({ slug, title }) => ({ href: `/admin/${slug}`, title }));
  const fresh = await enquiryCounts().then((c) => c.new).catch(() => 0);

  return (
    <div className="min-h-dvh bg-surface-2 text-ink md:grid md:grid-cols-[17rem_1fr]">
      <aside className="sticky top-0 z-20 flex flex-col bg-charcoal text-cream md:h-dvh">
        <div className="flex items-center justify-between gap-4 px-5 py-4 md:block md:px-7 md:py-8">
          <Link href="/admin" className="block">
            <span className="block font-serif text-2xl font-medium leading-none">Casa Lucia</span>
            <span className="mt-1.5 block text-[0.65rem] font-medium uppercase tracking-[0.25em] text-cream/75">Dashboard</span>
          </Link>
          <form action={logout} className="md:hidden">
            <button className="rounded-full border border-cream/40 px-3.5 py-1.5 text-sm text-cream hover:bg-cream hover:text-charcoal">Sign out</button>
          </form>
        </div>
        <AdminNav items={[{ href: "/admin", title: "Overview" }, { href: "/admin/enquiries", title: "Enquiries", badge: fresh }, ...nav]} />
        <div className="mt-auto hidden space-y-2 border-t border-cream/10 px-7 py-6 md:block">
          <a href="/private-dining" target="_blank" rel="noreferrer" className="flex items-center gap-2 text-sm text-cream/85 hover:text-cream">
            View live page <span aria-hidden="true">↗</span>
          </a>
          <form action={logout}>
            <button className="text-sm text-cream/85 hover:text-cream">Sign out</button>
          </form>
        </div>
      </aside>
      <main className="px-5 py-8 md:px-12 md:py-12">{children}</main>
    </div>
  );
}
