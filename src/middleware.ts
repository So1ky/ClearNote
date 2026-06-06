import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { SESSION_COOKIE, verifySessionToken } from "@/backend/lib/session";

const PUBLIC_PATHS = ["/login", "/signup", "/invite"];

function isPublicPath(pathname: string) {
  return PUBLIC_PATHS.some((path) => pathname === path || pathname.startsWith(`${path}/`));
}

function isProtectedApi(pathname: string) {
  if (!pathname.startsWith("/api/")) return false;
  if (pathname.startsWith("/api/auth/")) return false;
  return true;
}

function getSessionToken(request: NextRequest) {
  return request.cookies.get(SESSION_COOKIE)?.value;
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (isPublicPath(pathname)) {
    const token = getSessionToken(request);
    if (token && (await verifySessionToken(token)) && (pathname === "/login" || pathname === "/signup")) {
      return NextResponse.redirect(new URL("/", request.url));
    }
    return NextResponse.next();
  }

  const token = getSessionToken(request);
  const session = token ? await verifySessionToken(token) : null;

  if (!session) {
    if (pathname === "/" || isProtectedApi(pathname)) {
      if (pathname.startsWith("/api/")) {
        return NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });
      }
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("from", pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/", "/login", "/signup", "/invite/:path*", "/api/:path*"],
};
