"use server";

import {
  type EnquiryErrors,
  type EnquiryValues,
  emptyValues,
  validateEnquiry,
} from "@/lib/validation";
import { getPageContent } from "@/lib/getContent";

export type EnquiryState =
  | { status: "idle"; values: EnquiryValues; errors: EnquiryErrors }
  | { status: "error"; values: EnquiryValues; errors: EnquiryErrors }
  | { status: "success"; values: EnquiryValues; errors: EnquiryErrors; space: string; guests: number };

const str = (fd: FormData, key: string) => {
  const v = fd.get(key);
  return typeof v === "string" ? v : "";
};

export async function submitEnquiry(
  _prev: EnquiryState,
  formData: FormData,
): Promise<EnquiryState> {
  // Honeypot: real users never see or fill this field. Pretend success to bots.
  if (str(formData, "website")) {
    return { status: "success", values: emptyValues, errors: {}, space: "unknown", guests: 0 };
  }

  const values: EnquiryValues = {
    name: str(formData, "name").trim(),
    email: str(formData, "email").trim(),
    phone: str(formData, "phone").trim(),
    date: str(formData, "date"),
    guests: str(formData, "guests").trim(),
    space: str(formData, "space"),
    occasion: str(formData, "occasion"),
    message: str(formData, "message").trim(),
  };

  const { spaces } = await getPageContent();
  const errors = validateEnquiry(values, spaces);
  if (Object.keys(errors).length > 0) return { status: "error", values, errors };

  // No email service for this test: log the enquiry on the server.
  console.log("[private-dining enquiry]", JSON.stringify({ ...values, receivedAt: new Date().toISOString() }));

  return {
    status: "success",
    values: emptyValues,
    errors: {},
    space: values.space,
    guests: Number(values.guests),
  };
}
