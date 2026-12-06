import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ADMIN_COOKIE, isValidSession } from "./adminAuth";

/**
 * Real check for every dashboard page and Server Action. proxy.ts already bounces
 * signed-out visitors, but Server Actions can be called directly, so each one checks again.
 */
export async function requireAdmin() {
  const value = (await cookies()).get(ADMIN_COOKIE)?.value;
  if (!(await isValidSession(value))) redirect("/admin/login");
}
