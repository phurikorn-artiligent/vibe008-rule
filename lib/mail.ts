
import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

export const sendPasswordResetEmail = async (email: string, token: string) => {
  const resetLink = `http://localhost:3000/reset-password?token=${token}`;

  if (!process.env.RESEND_API_KEY) {
    console.log("-----------------------------------------");
    console.log(`[DEV MODE] Sending Password Reset Email to: ${email}`);
    console.log(`[DEV MODE] Reset Link: ${resetLink}`);
    console.log("-----------------------------------------");
    return;
  }

  try {
    const { data, error } = await resend.emails.send({
      from: process.env.RESEND_FROM_EMAIL || "onboarding@resend.dev",
      to: email,
      subject: "Reset your password",
      html: `<p>Click <a href="${resetLink}">here</a> to reset your password.</p>`,
    });

    if (error) {
      console.error("Resend Error:", error);
    }
  } catch (err) {
    console.error("Failed to send email:", err);
  }
};
