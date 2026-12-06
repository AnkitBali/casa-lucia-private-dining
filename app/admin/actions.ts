"use server";

import { cookies } from "next/headers";
import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { checkCredentials, createSession, ADMIN_COOKIE, ADMIN_SESSION_HOURS } from "@/lib/adminAuth";
import { requireAdmin } from "@/lib/adminSession";
import { findSection } from "@/lib/adminSections";
import { saveSection, type FieldErrors } from "@/lib/sanityAdmin";
import { CONTENT_TAG } from "@/lib/getContent";
import { ENQUIRY_STATUSES, updateEnquiry, type EnquiryStatus } from "@/lib/enquiries";

/* ---------- sign in / out ---------- */

export type LoginState = { error?: string; username?: string };

export async function login(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const user = String(formData.get("username") ?? "").trim();
  const pass = String(formData.get("password") ?? "");
  const next = String(formData.get("next") ?? "");

  if (!(await checkCredentials(user, pass))) {
    await new Promise((r) => setTimeout(r, 600)); // slow down guessing
    // React resets the form after an action; send the username back so only the password needs retyping.
    return { error: "That username and password don't match.", username: user };
  }

  (await cookies()).set(ADMIN_COOKIE, await createSession(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/admin",
    maxAge: ADMIN_SESSION_HOURS * 3600,
  });

  // Only ever send people back inside the dashboard (no open redirects).
  redirect(next.startsWith("/admin/") && !next.startsWith("/admin/login") ? next : "/admin");
}

export async function logout() {
  (await cookies()).set(ADMIN_COOKIE, "", { path: "/admin", maxAge: 0 });
  redirect("/admin/login");
}

/* ---------- saving a section ---------- */

export type SaveState =
  | { status: "idle" }
  | { status: "saved"; at: string; values: Record<string, unknown> }
  | { status: "error"; message: string; errors?: FieldErrors };

const MAX_PHOTO_BYTES = 4 * 1024 * 1024;

export async function save(slug: string, formData: FormData): Promise<SaveState> {
  await requireAdmin();
  const section = findSection(slug);
  if (!section) return { status: "error", message: "Unknown section." };

  let data: Record<string, unknown>;
  try {
    data = JSON.parse(String(formData.get("data") ?? "{}"));
  } catch {
    return { status: "error", message: "Couldn't read the form. Please reload and try again." };
  }

  // Photos arrive as "file:<path>" entries, e.g. "file:spaces.1.image".
  const files = new Map<string, File>();
  for (const [name, value] of formData.entries()) {
    if (!name.startsWith("file:") || !(value instanceof File) || value.size === 0) continue;
    if (!value.type.startsWith("image/")) return { status: "error", message: `${value.name} isn't an image.` };
    if (value.size > MAX_PHOTO_BYTES) return { status: "error", message: `${value.name} is over 4 MB. Please use a smaller photo.` };
    files.set(name.slice(5), value);
  }

  try {
    const result = await saveSection(section, data, files);
    if (!result.ok) return { status: "error", message: "Some fields need attention.", errors: result.errors };
    updateTag(CONTENT_TAG); // the live page rebuilds with the new copy on its next visit
    return { status: "saved", at: result.updatedAt, values: result.values };
  } catch (err) {
    console.error("[admin] save failed", err);
    return { status: "error", message: "Saving failed. Please try again in a moment." };
  }
}

/* ---------- enquiries ---------- */

export async function updateEnquiryAction(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("status") ?? "");
  const notes = String(formData.get("notes") ?? "").slice(0, 4000);
  if (!id || !ENQUIRY_STATUSES.some((s) => s.value === status)) redirect("/admin/enquiries");
  await updateEnquiry(id, status as EnquiryStatus, notes);
  revalidatePath("/admin", "layout"); // refresh the "new" counts
  redirect(`/admin/enquiries/${encodeURIComponent(id)}?saved=1`);
}
