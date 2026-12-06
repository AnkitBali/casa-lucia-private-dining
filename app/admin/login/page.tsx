import type { Metadata } from "next";
import { adminAuthConfigured } from "@/lib/adminAuth";
import LoginForm from "./LoginForm";

export const metadata: Metadata = {
  title: "Sign in | Casa Lucia Dashboard",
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

export default async function AdminLogin({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next = "/admin" } = await searchParams;
  return (
    <main className="relative grid min-h-dvh place-items-center overflow-hidden bg-charcoal px-5 py-16">
      <div aria-hidden="true" className="absolute -left-40 -top-40 size-[32rem] rounded-full bg-terracotta opacity-40 blur-3xl" />
      <div aria-hidden="true" className="absolute -bottom-48 -right-40 size-[32rem] rounded-full bg-olive opacity-40 blur-3xl" />
      <div className="relative w-full max-w-sm rounded-2xl bg-surface p-8 shadow-2xl shadow-black/40 md:p-10">
        <p className="font-serif text-3xl font-medium text-ink">Casa Lucia</p>
        <p className="mt-1 text-[0.7rem] font-medium uppercase tracking-[0.25em] text-ink/70">Dashboard</p>
        {adminAuthConfigured() ? (
          <>
            <p className="mt-6 text-ink/80">Sign in to update the private dining page.</p>
            <LoginForm next={next} />
          </>
        ) : (
          <p className="mt-6 text-ink/80">
            Sign-in isn&apos;t set up. Add <code>ADMIN_USERNAME</code>, <code>ADMIN_PASSWORD</code> and{" "}
            <code>ADMIN_SESSION_SECRET</code> to the environment, then redeploy.
          </p>
        )}
      </div>
    </main>
  );
}
