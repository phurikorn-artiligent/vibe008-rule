'use server';

import { z } from "zod";
import prisma from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { generatePasswordResetToken } from "@/lib/tokens";
import { sendPasswordResetEmail } from "@/lib/mail";
import { ForgotPasswordSchema, ResetPasswordSchema } from "@/app/lib/auth-definitions";

export async function sendResetLink(data: z.infer<typeof ForgotPasswordSchema>) {
  const result = ForgotPasswordSchema.safeParse(data);

  if (!result.success) {
    return { error: "Invalid email address" };
  }

  const { email } = result.data;

  const user = await prisma.user.findUnique({
    where: { email },
  });

  if (user) {
    const verificationToken = await generatePasswordResetToken(email);
    await sendPasswordResetEmail(verificationToken.email, verificationToken.token);
  }

  // Always return success to avoid enumerating emails
  return { success: "If an account exists, a reset email has been sent." };
}

export async function resetPassword(data: z.infer<typeof ResetPasswordSchema>, token?: string) {
  if (!token) {
    return { error: "Missing token!" };
  }

  const result = ResetPasswordSchema.safeParse(data);

  if (!result.success) {
    return { error: "Invalid password fields" };
  }

  const { password } = result.data;

  const existingToken = await prisma.verificationToken.findUnique({
    where: { token },
  });

  if (!existingToken) {
    return { error: "Invalid token!" };
  }

  const hasExpired = new Date(existingToken.expires) < new Date();

  if (hasExpired) {
    return { error: "Token has expired!" };
  }

  const existingUser = await prisma.user.findUnique({
    where: { email: existingToken.email },
  });

  if (!existingUser) {
    return { error: "Email does not exist!" };
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  await prisma.user.update({
    where: { id: existingUser.id },
    data: { password: hashedPassword },
  });

  await prisma.verificationToken.delete({
    where: { id: existingToken.id },
  });

  return { success: "Password updated!" };
}
