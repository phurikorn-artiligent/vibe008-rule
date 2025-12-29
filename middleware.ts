import NextAuth from 'next-auth';
import { authConfig } from './auth.config';

// Augment config with role-based redirect
const enhancedConfig = {
  ...authConfig,
  callbacks: {
    ...authConfig.callbacks,
    async authorized({ auth, request: { nextUrl } }: { auth: any, request: { nextUrl: URL } }) {
      const isLoggedIn = !!auth?.user;

      // Define public routes that don't require authentication
      const publicRoutes = ['/login', '/forgot-password', '/reset-password'];
      const isPublicRoute = publicRoutes.some(route => nextUrl.pathname.startsWith(route));

      // If not logged in and trying to access protected route
      if (!isLoggedIn && !isPublicRoute) {
        // Redirect to login
        return Response.redirect(new URL('/login', nextUrl));
      }

      // If logged in and on public route (login page), redirect based on role
      if (isLoggedIn && nextUrl.pathname === '/login') {
        const userRole = auth.user.role as string;
        const target = userRole === 'EMPLOYEE' ? '/dashboard/assets' : '/dashboard';
        return Response.redirect(new URL(target, nextUrl));
      }

      // Role-based redirect for dashboard root
      if (isLoggedIn && nextUrl.pathname === '/dashboard') {
        const userRole = auth.user.role as string;
        if (userRole === 'EMPLOYEE') {
          return Response.redirect(new URL('/dashboard/assets', nextUrl));
        }
      }

      // Allow access
      return true;
    }
  }
}

export default NextAuth(enhancedConfig).auth;

export const config = {
  // https://nextjs.org/docs/app/building-your-application/routing/middleware#matcher
  matcher: ['/((?!api|_next/static|_next/image|.*\\.png$).*)'],
};
