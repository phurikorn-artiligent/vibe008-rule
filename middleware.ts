import NextAuth from 'next-auth';
import { authConfig } from './auth.config';

// Augment config with role-based redirect
const enhancedConfig = {
  ...authConfig,
  callbacks: {
    ...authConfig.callbacks,
    async authorized({ auth, request: { nextUrl } }: { auth: any, request: { nextUrl: URL } }) {
      const isLoggedIn = !!auth?.user;
      const isOnDashboard = nextUrl.pathname.startsWith('/dashboard');

      if (isOnDashboard) {
        if (isLoggedIn) {
          // Role-based redirect logic
          const userRole = auth.user.role as string; // 'ADMIN' or 'EMPLOYEE'

          // Admin -> Dashboard (Overview)
          // Employee -> Asset List (/dashboard/assets)

          // Prevent redirect loop: if Employee is already at /dashboard/assets, don't redirect
          // If Employee accesses /dashboard (root), redirect to /dashboard/assets
          if (userRole === 'EMPLOYEE' && nextUrl.pathname === '/dashboard') {
            return Response.redirect(new URL('/dashboard/assets', nextUrl));
          }

          return true;
        }
        return false; // Redirect unauthenticated users to login page
      } else if (isLoggedIn) {
        // If logged in and at /login, redirect based on role
        if (nextUrl.pathname === '/login') {
          const userRole = auth.user.role as string;
          const target = userRole === 'EMPLOYEE' ? '/dashboard/assets' : '/dashboard';
          return Response.redirect(new URL(target, nextUrl));
        }
      }
      return true;
    }
  }
}

export default NextAuth(enhancedConfig).auth;

export const config = {
  // https://nextjs.org/docs/app/building-your-application/routing/middleware#matcher
  matcher: ['/((?!api|_next/static|_next/image|.*\\.png$).*)'],
};
