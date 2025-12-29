import { withAuth } from "next-auth/middleware"
import { NextResponse } from "next/server"

export default withAuth(
  function middleware(req) {
    const token = req.nextauth.token
    const isAuth = !!token
    const isLoginPage = req.nextUrl.pathname.startsWith('/login')
    const isRoot = req.nextUrl.pathname === '/'

    // If logged in and on login page, redirect
    if (isAuth && isLoginPage) {
      if (token.role === 'EMPLOYEE') {
        return NextResponse.redirect(new URL('/my-assets', req.url))
      }
      return NextResponse.redirect(new URL('/', req.url))
    }

    // Role-based protection: Redirect Employee from Root (Dashboard) to My Assets
    if (isAuth && isRoot && token.role === 'EMPLOYEE') {
      return NextResponse.redirect(new URL('/my-assets', req.url))
    }

    // Redirect Admin from My Assets (Admin management only)
    if (isAuth && req.nextUrl.pathname.startsWith('/my-assets') && token.role === 'ADMIN') {
      return NextResponse.redirect(new URL('/assets', req.url))
    }
  },
  {
    callbacks: {
      authorized: ({ req, token }) => {
        if (req.nextUrl.pathname.startsWith('/login')) {
          return true;
        }
        // Public routes are handled by matcher exclusion. 
        // If matched here, it requires auth.
        return !!token;
      },
    },
  }
)

export const config = {
  matcher: [
    "/",
    "/assets/:path*",
    "/my-assets/:path*",
    "/operations/:path*",
    "/settings/:path*",
    "/login"
  ],
}
