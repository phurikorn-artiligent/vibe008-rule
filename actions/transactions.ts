"use server";

import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { z } from "zod";

const assignAssetSchema = z.object({
  assetId: z.number(),
  employeeId: z.number(),
  notes: z.string().optional(),
  date: z.date().default(() => new Date()),
});

export type AssignAssetValues = z.infer<typeof assignAssetSchema>;

export async function assignAsset(data: AssignAssetValues) {
  try {
    const validated = assignAssetSchema.parse(data);

    // 1. Check if asset is available
    const asset = await prisma.asset.findUnique({
      where: { id: validated.assetId },
    });

    if (!asset) {
      return { success: false, error: "Asset not found" };
    }

    if (asset.status !== "AVAILABLE") {
      return { success: false, error: "Asset is not available for check-out" };
    }

    // 2. Perform Transaction: Create Record + Update Asset Status
    await prisma.$transaction([
      prisma.transaction.create({
        data: {
          action: "CHECK_OUT",
          assetId: validated.assetId,
          employeeId: validated.employeeId,
          notes: validated.notes,
          date: validated.date,
        },
      }),
      prisma.asset.update({
        where: { id: validated.assetId },
        data: {
          status: "IN_USE",
        },
      }),
    ]);

    revalidatePath("/assets");
    revalidatePath("/operations/check-out");

    return { success: true };
  } catch (error) {
    console.error("Failed to assign asset:", error);
    return { success: false, error: "Failed to assign asset" };
  }
}
