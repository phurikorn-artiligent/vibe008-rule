'use server';

import { signIn } from '@/auth';
import { AuthError } from 'next-auth';

export async function authenticate(
  prevState: string | undefined,
  formData: FormData,
) {
  try {
    console.log("Attempting sign in...");
    // Convert formData to object and add redirectTo
    // This handles the redirect to dashboard, middleware will handle role-specific path
    await signIn('credentials', {
      email: formData.get('email'),
      password: formData.get('password'),
      redirectTo: '/dashboard',
    });
    console.log("Sign in returned without throwing (Unexpected)");
  } catch (error) {
    console.log("Sign in threw error:", error);
    if (error instanceof AuthError) {
      switch (error.type) {
        case 'CredentialsSignin':
          return 'Invalid credentials.';
        default:
          return 'Something went wrong.';
      }
    }
    throw error;
  }
}
