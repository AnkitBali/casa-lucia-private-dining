import { NextResponse, type NextRequest } from "next/server";
import { ADMIN_COOKIE, isValidSession } from "@/lib/adminAuth";

// Gate the dashboard: no valid session cookie → the sign-in screen.
export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  // The sign-in page, and the share image link previews fetch (e.g. /admin/opengraph-image.jpg), stay public.
  if (pathname === "/admin/login" || pathname.startsWith("/admin/opengraph-image")) return NextResponse.next();

  if (await isValidSession(request.cookies.get(ADMIN_COOKIE)?.value)) return NextResponse.next();

  const login = new URL("/admin/login", request.url);
  if (pathname !== "/admin") login.searchParams.set("next", pathname + search);
  return NextResponse.redirect(login);
}

export const config = {
  matcher: ["/admin", "/admin/:path*"],
};
