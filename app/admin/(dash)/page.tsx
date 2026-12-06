import Link from "next/link";
import { sections } from "@/lib/adminSections";
import { loadDoc } from "@/lib/sanityAdmin";
import { enquiryCounts } from "@/lib/enquiries";

export const dynamic = "force-dynamic";

const sydney = (iso: string) =>
  new Intl.DateTimeFormat("en-AU", { dateStyle: "medium", timeStyle: "short", timeZone: "Australia/Sydney" }).format(new Date(iso));

export default async function Overview() {
  const [doc, counts] = await Promise.all([loadDoc().catch(() => null), enquiryCounts().catch(() => null)]);

  return (
    <div className="mx-auto max-w-4xl">
      <p className="text-[0.7rem] font-medium uppercase tracking-[0.25em] text-accent">Private dining page</p>
      <h1 className="mt-2 font-serif text-4xl font-medium md:text-5xl">Welcome back</h1>
      <p className="mt-3 max-w-xl text-lg text-ink/80">
        Choose what you&apos;d like to change. Saved changes appear on the live page within a few seconds.
      </p>

      <div className="mt-6 flex flex-wrap items-center gap-3 text-sm">
        {doc?._updatedAt && (
          <span className="rounded-full bg-surface px-3.5 py-1.5 text-ink/80 ring-1 ring-ink/10">Last saved {sydney(doc._updatedAt)}</span>
        )}
        {!doc && <span className="rounded-full bg-terracotta/10 px-3.5 py-1.5 text-terracotta-dark">Couldn&apos;t reach the content store.</span>}
        <a href="/private-dining" target="_blank" rel="noreferrer" className="rounded-full bg-surface px-3.5 py-1.5 font-medium text-accent ring-1 ring-ink/10 hover:ring-accent">
          View live page ↗
        </a>
      </div>

      <Link
        href={counts?.new ? "/admin/enquiries?status=new" : "/admin/enquiries"}
        className="group mt-10 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-charcoal p-6 text-cream transition hover:bg-terracotta-dark md:p-8"
      >
        <span>
          <span className="block text-[0.7rem] font-medium uppercase tracking-[0.25em] text-cream/75">Enquiries</span>
          <span className="mt-2 block font-serif text-3xl font-medium">
            {counts === null ? "Inbox" : counts.new ? `${counts.new} new ${counts.new === 1 ? "enquiry" : "enquiries"}` : "You're all caught up"}
          </span>
          {counts !== null && <span className="mt-1 block text-cream/80">{counts.all} in total · {counts.booked} booked</span>}
        </span>
        <span className="font-medium">
          Open inbox <span aria-hidden="true" className="inline-block transition group-hover:translate-x-1">→</span>
        </span>
      </Link>

      <h2 className="mt-12 font-serif text-2xl font-medium">Page content</h2>
      <ul className="mt-4 grid gap-4 sm:grid-cols-2">
        {sections.map((s, i) => (
          <li key={s.slug}>
            <Link
              href={`/admin/${s.slug}`}
              className="group flex h-full flex-col rounded-2xl bg-surface p-6 ring-1 ring-ink/10 transition hover:-translate-y-0.5 hover:shadow-lg hover:shadow-black/5 hover:ring-accent/50"
            >
              <span className="font-serif text-sm italic text-accent">{String(i + 1).padStart(2, "0")}</span>
              <span className="mt-2 font-serif text-2xl font-medium">{s.title}</span>
              <span className="mt-2 flex-1 text-ink/75">{s.summary}</span>
              <span className="mt-4 text-sm font-medium text-accent">
                Edit <span aria-hidden="true" className="inline-block transition group-hover:translate-x-1">→</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
