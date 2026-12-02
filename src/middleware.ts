import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || "learnerskart_enterprise_crm_jwt_secret_key_2026_super_secure"
);

const PUBLIC_PATHS = [
  "/login",
  "/api/auth/login",
  "/api/lead-capture", // Public webhook for website lead ingestion
  "/api/website-events", // Public tracker for website visitors & page views
  "/_next",
  "/favicon.ico",
  "/static",
];

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Allow public paths & static assets
  if (PUBLIC_PATHS.some((path) => pathname.startsWith(path))) {
    const res = NextResponse.next();
    if (pathname.startsWith("/login")) {
      res.headers.set("Cache-Control", "no-store, no-cache, must-revalidate");
    }
    return res;
  }

  const token = req.cookies.get("lk_crm_session")?.value;

  if (!token) {
    const loginUrl = new URL("/login", req.url);
    loginUrl.searchParams.set("from", pathname);
    const res = NextResponse.redirect(loginUrl);
    res.headers.set("Cache-Control", "private, no-store, no-cache, must-revalidate");
    res.headers.set("Vary", "Cookie");
    return res;
  }

  try {
    await jwtVerify(token, JWT_SECRET);
    const res = NextResponse.next();
    res.headers.set("Cache-Control", "private, no-store, no-cache, must-revalidate");
    res.headers.set("Vary", "Cookie");
    return res;
  } catch {
    const loginUrl = new URL("/login", req.url);
    const response = NextResponse.redirect(loginUrl);
    response.cookies.delete("lk_crm_session");
    response.headers.set("Cache-Control", "private, no-store, no-cache, must-revalidate");
    response.headers.set("Vary", "Cookie");
    return response;
  }
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
