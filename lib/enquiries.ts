import "server-only";
import { createClient } from "next-sanity";
import { apiVersion, projectId } from "@/sanity/env";
import type { EnquiryValues } from "./validation";

/**
 * Enquiries hold names, emails and phone numbers, so they live in a separate
 * PRIVATE dataset ("enquiries"). The page content dataset is public; this one
 * can only be read with the server's token.
 */
const ENQUIRY_DATASET = process.env.SANITY_ENQUIRY_DATASET ?? "enquiries";

export const ENQUIRY_STATUSES = [
  { value: "new", label: "New" },
  { value: "contacted", label: "Contacted" },
  { value: "booked", label: "Booked" },
  { value: "closed", label: "Closed" },
] as const;
export type EnquiryStatus = (typeof ENQUIRY_STATUSES)[number]["value"];

export type Enquiry = Omit<EnquiryValues, "guests"> & {
  _id: string;
  guests: number;
  status: EnquiryStatus;
  notes?: string;
  submittedAt: string;
};

const client = () => {
  const token = process.env.SANITY_WRITE_TOKEN;
  if (!projectId || !token) throw new Error("Sanity is not configured for enquiries.");
  return createClient({ projectId, dataset: ENQUIRY_DATASET, apiVersion, token, useCdn: false, perspective: "raw" });
};

export async function storeEnquiry(v: EnquiryValues) {
  await client().create({
    _type: "enquiry",
    ...v,
    guests: Number(v.guests),
    status: "new",
    submittedAt: new Date().toISOString(),
  });
}

const FIELDS = `_id, name, email, phone, date, guests, space, occasion, message, status, notes, submittedAt`;

export async function listEnquiries(status?: string) {
  const filter = status ? ` && status == $status` : "";
  return client().fetch<Enquiry[]>(`*[_type == "enquiry"${filter}] | order(submittedAt desc) { ${FIELDS} }`, status ? { status } : {});
}

export async function enquiryCounts() {
  return client().fetch<Record<EnquiryStatus | "all", number>>(
    `{ "all": count(*[_type == "enquiry"]), "new": count(*[_type == "enquiry" && status == "new"]),
       "contacted": count(*[_type == "enquiry" && status == "contacted"]), "booked": count(*[_type == "enquiry" && status == "booked"]),
       "closed": count(*[_type == "enquiry" && status == "closed"]) }`,
  );
}

export async function getEnquiry(id: string) {
  return client().fetch<Enquiry | null>(`*[_type == "enquiry" && _id == $id][0]{ ${FIELDS} }`, { id });
}

export async function updateEnquiry(id: string, status: EnquiryStatus, notes: string) {
  await client().patch(id).set({ status, notes }).commit();
}
