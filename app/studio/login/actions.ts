"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { checkCredentials, createSession, STUDIO_COOKIE, STUDIO_SESSION_HOURS } from "@/lib/studioAuth";

export type LoginState = { error?: string; username?: string };

export async function login(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const user = String(formData.get("username") ?? "").trim();
  const pass = String(formData.get("password") ?? "");
  const next = String(formData.get("next") ?? "");

  if (!(await checkCredentials(user, pass))) {
    // React resets the form after an action; send the username back so only the password needs retyping.
    return { error: "That username and password don't match.", username: user };
  }

  (await cookies()).set(STUDIO_COOKIE, await createSession(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/studio",
    maxAge: STUDIO_SESSION_HOURS * 3600,
  });

  // Only ever send people back inside the Studio (no open redirects).
  redirect(next.startsWith("/studio") && !next.startsWith("/studio/login") ? next : "/studio");
}
