import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

export default withAuth(
  function middleware(req) {
    const isAdmin = (req.nextauth.token as any)?.isAdmin;
    if (req.nextUrl.pathname.startsWith("/admin") && !isAdmin) {
      return NextResponse.redirect(new URL("/terminal", req.url));
    }
    return NextResponse.next();
  },
  {
    pages: { signIn: "/login" },
    callbacks: {
      authorized: ({ token }) => !!token,
    },
  }
);

// Protects /admin/* (admin only) and /terminal/* (any logged-in user)
export const config = {
  matcher: ["/admin/:path*", "/terminal/:path*"],
};
