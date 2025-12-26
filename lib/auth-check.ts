import { auth } from "@/auth";
import { redirect } from "next/navigation";

export async function requireAdmin() {
  const session = await auth();

  if (!session || !session.user || session.user.role !== "ADMIN") {
    throw new Error("Unauthorized: Admin access required");
  }

  return session;
}

export async function requireUser() {
  const session = await auth();

  if (!session || !session.user) {
    redirect("/login");
  }

  return session;
}
