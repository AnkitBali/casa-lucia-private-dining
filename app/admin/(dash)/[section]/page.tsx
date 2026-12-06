import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { findSection } from "@/lib/adminSections";
import { loadDoc } from "@/lib/sanityAdmin";
import SectionEditor from "@/components/admin/SectionEditor";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ section: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: findSection((await params).section)?.title ?? "Not found" };
}

export default async function SectionPage({ params }: Props) {
  const section = findSection((await params).section);
  if (!section) notFound();

  const doc = await loadDoc();
  // Only this section's fields go to the browser.
  const initial = Object.fromEntries(section.fields.map((f) => [f.name, doc[f.name] ?? null]));

  return (
    <div className="mx-auto max-w-3xl">
      <Link href="/admin" className="text-sm text-ink/70 hover:text-accent">
        ← Overview
      </Link>
      <h1 className="mt-3 font-serif text-4xl font-medium">{section.title}</h1>
      <p className="mt-2 text-lg text-ink/80">{section.summary}</p>
      <SectionEditor slug={section.slug} initial={initial} />
    </div>
  );
}
