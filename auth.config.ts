import type { NextAuthConfig } from 'next-auth';

export const authConfig = {
  pages: {
    signIn: '/login',
  },
  providers: [
    // Added later in auth.ts
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = (user as any).role;
      }
      return token;
    },
    async session({ session, token }) {
      if (token && session.user) {
        session.user.role = token.role as any;
      }
      return session;
    },
    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = !!auth?.user;

      // Define public routes
      const publicRoutes = ['/login', '/forgot-password', '/reset-password'];
      const isPublicRoute = publicRoutes.some(route => nextUrl.pathname.startsWith(route));

      // If not logged in and not on a public route, redirect to login
      if (!isLoggedIn && !isPublicRoute) {
        return Response.redirect(new URL('/login', nextUrl));
      }

      // If logged in
      if (isLoggedIn) {
        // If on login page, redirect to appropriate dashboard
        if (nextUrl.pathname === '/login') {
          const userRole = auth.user?.role as string;
          const target = userRole === 'EMPLOYEE' ? '/dashboard/assets' : '/dashboard';
          return Response.redirect(new URL(target, nextUrl));
        }

        // If on dashboard root, handle role-based redirect
        if (nextUrl.pathname === '/dashboard') {
          const userRole = auth.user?.role as string;
          if (userRole === 'EMPLOYEE') {
            return Response.redirect(new URL('/dashboard/assets', nextUrl));
          }
        }
      }

      return true;
    },
  },
} satisfies NextAuthConfig;
