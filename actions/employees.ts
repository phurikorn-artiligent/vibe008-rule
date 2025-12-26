"use server";

import prisma from "@/lib/prisma";

export async function getEmployees() {
  try {
    const employees = await prisma.user.findMany({
      where: {
        role: "EMPLOYEE",
      },
      orderBy: {
        name: "asc",
      },
    });
    return { success: true, data: employees };
  } catch (error) {
    console.error("Failed to fetch employees:", error);
    return { success: false, error: "Failed to fetch employees" };
  }
}
