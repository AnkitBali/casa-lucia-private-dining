import { NextResponse, type NextRequest } from "next/server";
import { isValidSession, STUDIO_COOKIE } from "@/lib/studioAuth";

// Hands the Studio its Sanity editor token, but only to a signed-in admin.
// proxy.ts already gates /studio/*; this checks again so the token can never leak if the matcher changes.
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const token = process.env.SANITY_STUDIO_EDITOR_TOKEN;
  if (!token || !(await isValidSession(request.cookies.get(STUDIO_COOKIE)?.value))) {
    return NextResponse.json({ token: null }, { status: 401, headers: { "Cache-Control": "no-store" } });
  }
  return NextResponse.json({ token }, { headers: { "Cache-Control": "no-store" } });
}
