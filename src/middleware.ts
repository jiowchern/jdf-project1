import { NextRequest, NextResponse } from "next/server";
import { verifyTokenEdge } from "@/lib/jwt-edge";

export async function middleware(request: NextRequest) {
  const token = request.cookies.get("token")?.value;
  const { pathname } = request.nextUrl;

  // Admin routes protection
  if (pathname.startsWith("/admin") && pathname !== "/admin/login") {
    if (!token) {
      return NextResponse.redirect(new URL("/admin/login", request.url));
    }
    const payload = await verifyTokenEdge(token);
    if (!payload || payload.role !== "admin") {
      return NextResponse.redirect(new URL("/admin/login", request.url));
    }
  }

  // Redirect logged-in users away from login/register pages
  if (pathname === "/login" || pathname === "/register") {
    if (token) {
      const payload = await verifyTokenEdge(token);
      if (payload && payload.role === "customer") {
        return NextResponse.redirect(new URL("/products", request.url));
      }
    }
  }

  if (pathname === "/admin/login") {
    if (token) {
      const payload = await verifyTokenEdge(token);
      if (payload && payload.role === "admin") {
        return NextResponse.redirect(new URL("/admin", request.url));
      }
    }
  }

  // Set locale cookie if not present
  const response = NextResponse.next();
  if (!request.cookies.get("locale")?.value) {
    response.cookies.set("locale", "en", {
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
    });
  }

  return response;
}

export const config = {
  matcher: ["/admin/:path*", "/login", "/register"],
};
