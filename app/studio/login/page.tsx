import type { Metadata } from "next";
import { studioAuthConfigured } from "@/lib/studioAuth";
import LoginForm from "./LoginForm";

export const metadata: Metadata = {
  title: "Sign in | Casa Lucia Studio",
  robots: { index: false, follow: false },
};

export default async function StudioLogin({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next = "/studio" } = await searchParams;
  return (
    <main className="grid min-h-dvh place-items-center bg-surface-2 px-5 py-16">
      <div className="w-full max-w-sm rounded-2xl bg-surface p-8 shadow-xl shadow-black/10 ring-1 ring-ink/10 md:p-10">
        <p className="font-serif text-3xl font-medium text-ink">Casa Lucia</p>
        <p className="mt-1 text-[0.7rem] font-medium uppercase tracking-[0.25em] text-ink/70">Content studio</p>
        {studioAuthConfigured() ? (
          <>
            <p className="mt-6 text-ink/80">Sign in to edit the private dining page.</p>
            <LoginForm next={next} />
          </>
        ) : (
          <p className="mt-6 text-ink/80">
            Studio sign-in isn&apos;t set up. Add <code>STUDIO_USERNAME</code>, <code>STUDIO_PASSWORD</code> and{" "}
            <code>STUDIO_SESSION_SECRET</code> to the environment, then redeploy.
          </p>
        )}
      </div>
    </main>
  );
}
