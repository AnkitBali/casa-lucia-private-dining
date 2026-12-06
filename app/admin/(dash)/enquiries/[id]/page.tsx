import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ENQUIRY_STATUSES, getEnquiry } from "@/lib/enquiries";
import { updateEnquiryAction } from "../../../actions";
import { fmtEventDate, fmtSubmitted, spaceName, StatusPill } from "../shared";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Enquiry" };

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string }> };

export default async function EnquiryDetail({ params, searchParams }: Props) {
  const [{ id }, { saved }] = await Promise.all([params, searchParams]);
  const e = await getEnquiry(id);
  if (!e) notFound();

  const subject = encodeURIComponent(`Your private dining enquiry at Casa Lucia (${fmtEventDate(e.date)})`);
  const rows: [string, React.ReactNode][] = [
    ["Event date", fmtEventDate(e.date)],
    ["Guests", e.guests],
    ["Space", spaceName(e.space)],
    ["Occasion", e.occasion],
    ["Email", <a key="e" href={`mailto:${e.email}`} className="text-accent underline underline-offset-2">{e.email}</a>],
    ["Phone", <a key="p" href={`tel:${e.phone.replace(/\s/g, "")}`} className="text-accent underline underline-offset-2">{e.phone}</a>],
    ["Sent", fmtSubmitted(e.submittedAt)],
  ];

  return (
    <div className="mx-auto max-w-3xl">
      <Link href="/admin/enquiries" className="text-sm text-ink/70 hover:text-accent">
        ← All enquiries
      </Link>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <h1 className="font-serif text-4xl font-medium">{e.name}</h1>
        <StatusPill status={e.status} />
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        <a href={`mailto:${e.email}?subject=${subject}`} className="rounded-full bg-terracotta-dark px-5 py-2.5 font-medium text-cream hover:bg-charcoal dark:hover:bg-terracotta">
          Reply by email
        </a>
        <a href={`tel:${e.phone.replace(/\s/g, "")}`} className="rounded-full px-5 py-2.5 font-medium ring-1 ring-ink/25 hover:ring-accent hover:text-accent">
          Call {e.phone}
        </a>
      </div>

      <dl className="mt-8 grid gap-x-6 gap-y-4 rounded-2xl bg-surface p-6 ring-1 ring-ink/10 sm:grid-cols-2">
        {rows.map(([k, v]) => (
          <div key={k}>
            <dt className="text-xs font-medium uppercase tracking-widest text-ink/60">{k}</dt>
            <dd className="mt-1 text-lg">{v}</dd>
          </div>
        ))}
        <div className="sm:col-span-2">
          <dt className="text-xs font-medium uppercase tracking-widest text-ink/60">Message</dt>
          <dd className="mt-1 whitespace-pre-line text-lg leading-relaxed">{e.message || <span className="text-ink/60">No message.</span>}</dd>
        </div>
      </dl>

      <form action={updateEnquiryAction} className="mt-6 rounded-2xl bg-surface p-6 ring-1 ring-ink/10">
        <h2 className="font-serif text-2xl font-medium">Follow-up</h2>
        <input type="hidden" name="id" value={e._id} />
        <label htmlFor="status" className="mt-4 block text-sm font-medium">
          Status
        </label>
        <select id="status" name="status" defaultValue={e.status} className="mt-1.5 block w-full max-w-xs rounded-lg border border-ink/20 bg-surface px-3.5 py-2.5 text-base dark:bg-surface-2">
          {ENQUIRY_STATUSES.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
        <label htmlFor="notes" className="mt-4 block text-sm font-medium">
          Team notes <span className="font-normal text-ink/60">(only visible here)</span>
        </label>
        <textarea id="notes" name="notes" rows={4} defaultValue={e.notes ?? ""} className="mt-1.5 block w-full rounded-lg border border-ink/20 bg-surface px-3.5 py-2.5 text-base leading-relaxed dark:bg-surface-2" />
        <div className="mt-4 flex flex-wrap items-center gap-4">
          <button className="rounded-full bg-terracotta-dark px-6 py-2.5 font-medium text-cream hover:bg-charcoal dark:hover:bg-terracotta">Save follow-up</button>
          {saved && (
            <p role="status" className="text-sm text-olive-dark dark:text-accent-2">
              Saved.
            </p>
          )}
        </div>
      </form>
    </div>
  );
}
