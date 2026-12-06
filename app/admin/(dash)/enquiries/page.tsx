import type { Metadata } from "next";
import Link from "next/link";
import { ENQUIRY_STATUSES, enquiryCounts, listEnquiries, type EnquiryStatus } from "@/lib/enquiries";
import { fmtEventDate, fmtSubmitted, spaceName, StatusPill } from "./shared";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Enquiries" };

type Props = { searchParams: Promise<{ status?: string }> };

export default async function Enquiries({ searchParams }: Props) {
  const { status } = await searchParams;
  const active = ENQUIRY_STATUSES.some((s) => s.value === status) ? (status as EnquiryStatus) : undefined;
  const [items, counts] = await Promise.all([listEnquiries(active), enquiryCounts()]).catch(() => [null, null] as const);

  const tabs = [{ value: undefined, label: "All", count: counts?.all }, ...ENQUIRY_STATUSES.map((s) => ({ ...s, count: counts?.[s.value] }))];

  return (
    <div className="mx-auto max-w-4xl">
      <p className="text-[0.7rem] font-medium uppercase tracking-[0.25em] text-accent">Inbox</p>
      <h1 className="mt-2 font-serif text-4xl font-medium md:text-5xl">Enquiries</h1>
      <p className="mt-3 text-lg text-ink/80">Every enquiry sent from the private dining form, newest first.</p>

      <nav aria-label="Filter by status" className="-mx-5 mt-8 overflow-x-auto px-5">
        <ul className="flex gap-2">
          {tabs.map((t) => {
            const on = t.value === active;
            return (
              <li key={t.label} className="shrink-0">
                <Link
                  href={t.value ? `/admin/enquiries?status=${t.value}` : "/admin/enquiries"}
                  aria-current={on ? "page" : undefined}
                  className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium ring-1 transition ${
                    on ? "bg-charcoal text-cream ring-charcoal dark:bg-cream dark:text-charcoal" : "bg-surface text-ink/80 ring-ink/10 hover:ring-accent"
                  }`}
                >
                  {t.label}
                  {t.count !== undefined && <span className={`tabular-nums ${on ? "opacity-80" : "text-ink/55"}`}>{t.count}</span>}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {items === null ? (
        <p className="mt-8 rounded-2xl bg-terracotta/10 p-5 text-terracotta-dark">Couldn&apos;t load enquiries just now. Please refresh in a moment.</p>
      ) : items.length === 0 ? (
        <div className="mt-8 rounded-2xl bg-surface p-10 text-center ring-1 ring-ink/10">
          <p className="font-serif text-2xl">{active ? "Nothing here" : "No enquiries yet"}</p>
          <p className="mt-2 text-ink/70">New enquiries from the website appear here as soon as they&apos;re sent.</p>
        </div>
      ) : (
        <ul className="mt-6 space-y-3">
          {items.map((e) => (
            <li key={e._id}>
              <Link
                href={`/admin/enquiries/${e._id}`}
                className={`group block rounded-2xl bg-surface p-5 ring-1 transition hover:shadow-lg hover:shadow-black/5 hover:ring-accent/50 ${
                  e.status === "new" ? "ring-terracotta/40" : "ring-ink/10"
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
                  <div className="min-w-0">
                    <p className="flex flex-wrap items-center gap-2">
                      <span className="font-serif text-xl font-medium">{e.name}</span>
                      <StatusPill status={e.status} />
                    </p>
                    <p className="mt-1 text-ink/80">
                      {e.occasion} · {e.guests} guests · {spaceName(e.space)}
                    </p>
                  </div>
                  <div className="text-right text-sm">
                    <p className="font-medium">{fmtEventDate(e.date)}</p>
                    <p className="text-ink/60">Sent {fmtSubmitted(e.submittedAt)}</p>
                  </div>
                </div>
                {e.message && <p className="mt-3 line-clamp-2 text-ink/70">{e.message}</p>}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
