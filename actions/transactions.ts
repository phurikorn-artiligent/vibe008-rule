"use server";

import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { z } from "zod";

const assignAssetSchema = z.object({
  assetId: z.number(),
  userId: z.string(), // Changed to string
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
          userId: validated.userId, // use userId
          notes: validated.notes,
          date: validated.date,
        },
      }),
      prisma.asset.update({
        where: { id: validated.assetId },
        data: {
          status: "IN_USE",
          userId: validated.userId, // Update holder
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

const returnAssetSchema = z.object({
  assetId: z.number(),
  notes: z.string().optional(),
  date: z.date().default(() => new Date()),
});

export type ReturnAssetValues = z.infer<typeof returnAssetSchema>;

export async function returnAsset(data: ReturnAssetValues) {
  try {
    const validated = returnAssetSchema.parse(data);

    // 1. Check if asset is IN_USE and find associated employee
    const asset = await prisma.asset.findUnique({
      where: { id: validated.assetId },
    });

    if (!asset) {
      return { success: false, error: "Asset not found" };
    }

    if (asset.status !== "IN_USE") {
      return { success: false, error: "Asset is not checked out" };
    }

    // Find the last CHECK_OUT transaction to identify the employee
    const lastCheckout = await prisma.transaction.findFirst({
      where: {
        assetId: validated.assetId,
        action: "CHECK_OUT",
      },
      orderBy: {
        date: "desc",
      },
      take: 1
    });

    if (!lastCheckout) {
      return { success: false, error: "No active checkout record found for this asset" };
    }

    // 2. Perform Transaction: Create Record + Update Asset Status
    await prisma.$transaction([
      prisma.transaction.create({
        data: {
          action: "CHECK_IN",
          assetId: validated.assetId,
          userId: lastCheckout.userId, // Use the user who checked it out
          notes: validated.notes,
          date: validated.date,
        },
      }),
      prisma.asset.update({
        where: { id: validated.assetId },
        data: {
          status: "AVAILABLE",
          userId: null, // Clear holder
        },
      }),
    ]);

    revalidatePath("/assets");
    revalidatePath("/operations/check-in");

    return { success: true };
  } catch (error) {
    console.error("Failed to return asset:", error);
    return { success: false, error: "Failed to return asset" };
  }
}
