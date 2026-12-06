import { spaces } from "@/lib/content";
import type { EnquiryStatus } from "@/lib/enquiries";

const spaceNames: Record<string, string> = { ...Object.fromEntries(spaces.map((s) => [s.id, s.name])), unsure: "Not sure yet" };
export const spaceName = (id: string) => spaceNames[id] ?? id;

const tz = "Australia/Sydney";
export const fmtSubmitted = (iso: string) =>
  new Intl.DateTimeFormat("en-AU", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", timeZone: tz }).format(new Date(iso));
// Event dates are plain "YYYY-MM-DD" strings: format them without shifting time zones.
export const fmtEventDate = (ymd: string) =>
  new Intl.DateTimeFormat("en-AU", { weekday: "short", day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(`${ymd}T00:00:00Z`));

const pill: Record<EnquiryStatus, string> = {
  new: "bg-terracotta-dark text-cream",
  contacted: "bg-[#e9d9b8] text-charcoal",
  booked: "bg-olive-dark text-cream",
  closed: "bg-ink/10 text-ink/75",
};
const label: Record<EnquiryStatus, string> = { new: "New", contacted: "Contacted", booked: "Booked", closed: "Closed" };

export function StatusPill({ status }: { status: EnquiryStatus }) {
  return <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${pill[status] ?? pill.closed}`}>{label[status] ?? status}</span>;
}
