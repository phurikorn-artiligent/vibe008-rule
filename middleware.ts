import { withAuth } from "next-auth/middleware"
import { NextResponse } from "next/server"

export default withAuth(
  function middleware(req) {
    const token = req.nextauth.token
    const isAuth = !!token
    const isLoginPage = req.nextUrl.pathname.startsWith('/login')
    const isDashboard = req.nextUrl.pathname.startsWith('/dashboard')

    // If logged in and on login page, redirect based on role
    if (isAuth && isLoginPage) {
      if (token.role === 'EMPLOYEE') {
        return NextResponse.redirect(new URL('/dashboard/assets', req.url))
      }
      return NextResponse.redirect(new URL('/', req.url))
    }

    // Role-based protection for Employee accessing (root) Dashboard
    if (isDashboard && token?.role === 'EMPLOYEE') {
      // Allow access to /dashboard/assets and /dashboard/my-assets
      if (req.nextUrl.pathname === '/') {
        return NextResponse.redirect(new URL('/dashboard/assets', req.url))
      }
    }
  },
  {
    callbacks: {
      authorized: ({ req, token }) => {
        if (req.nextUrl.pathname.startsWith('/login')) {
          return true;
        }
        return !!token;
      },
    },
  }
)

export const config = {
  matcher: ["/dashboard/:path*", "/login"],
}
