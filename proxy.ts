import { NextResponse, type NextRequest } from "next/server";
import { isValidSession, STUDIO_COOKIE } from "@/lib/studioAuth";

// Gate the Sanity Studio: no valid session cookie → the login screen.
export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  if (pathname === "/studio/login" || pathname === "/studio/logout") return NextResponse.next();

  if (await isValidSession(request.cookies.get(STUDIO_COOKIE)?.value)) return NextResponse.next();

  const login = new URL("/studio/login", request.url);
  login.searchParams.set("next", pathname + search);
  return NextResponse.redirect(login);
}

export const config = {
  matcher: ["/studio", "/studio/:path*"],
};
