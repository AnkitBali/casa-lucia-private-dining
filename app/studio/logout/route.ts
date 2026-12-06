import { NextResponse, type NextRequest } from "next/server";
import { STUDIO_COOKIE } from "@/lib/studioAuth";

// Visit /studio/logout to end the Studio session.
export function GET(request: NextRequest) {
  const res = NextResponse.redirect(new URL("/studio/login", request.url));
  res.cookies.set(STUDIO_COOKIE, "", { path: "/studio", maxAge: 0 });
  // Also wipe the Studio's stored Sanity token from this browser.
  res.headers.set("Clear-Site-Data", '"storage"');
  return res;
}
