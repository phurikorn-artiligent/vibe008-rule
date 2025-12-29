"use server";

import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth-check";
import { AssetStatus } from "@prisma/client";

export async function selfCheckOut(assetId: number) {
  try {
    const user = await requireUser();
    const userId = user.id;

    if (!userId) {
      return { success: false, error: "User ID not found in session" };
    }

    // 1. Check if asset is available
    const asset = await prisma.asset.findUnique({
      where: { id: assetId },
    });

    if (!asset) {
      return { success: false, error: "Asset not found" };
    }

    if (asset.status !== "AVAILABLE") {
      return { success: false, error: "Asset is not available for check-out" };
    }

    // 2. Perform Transaction
    // We update Asset status and create a Transaction record
    await prisma.$transaction(async (tx) => {
      // Update Asset
      await tx.asset.update({
        where: { id: assetId },
        data: { status: "IN_USE" }
      });

      // Create Transaction
      await tx.transaction.create({
        data: {
          assetId: assetId,
          userId: userId,
          action: "CHECK_OUT",
          date: new Date(),
          notes: "Self-service check-out"
        }
      });
    });

    try {
      revalidatePath("/assets");
    } catch (error) {
      // Ignore revalidate error in test scripts/standalone mode
      if (!process.env.TEST_USER_ID) {
        console.error("Revalidate failed:", error);
      }
    }
    return { success: true };
  } catch (error) {
    console.error("Self check-out failed:", error);
    return { success: false, error: "Failed to check out asset" };
  }
}

export async function selfCheckIn(assetId: number) {
  try {
    const user = await requireUser();
    const userId = user.id;

    if (!userId) {
      return { success: false, error: "User ID not found in session" };
    }

    // 1. Verify user holds this asset
    // We check the latest transaction for this asset
    const lastTx = await prisma.transaction.findFirst({
      where: { assetId: assetId },
      orderBy: { date: 'desc' },
      take: 1
    });

    // Ideally, current holder logic should be robust. 
    // If last action was CHECK_OUT and user is the same, then they hold it.S
    const asset = await prisma.asset.findUnique({ where: { id: assetId } });

    if (asset?.status !== "IN_USE") {
      return { success: false, error: "Asset is not currently in use" };
    }

    if (!lastTx || lastTx.userId !== userId || lastTx.action !== 'CHECK_OUT') {
      return { success: false, error: "You do not appear to be the current holder of this asset" };
    }

    // 2. Perform Transaction
    await prisma.$transaction(async (tx) => {
      // Update Asset
      await tx.asset.update({
        where: { id: assetId },
        data: { status: "AVAILABLE" }
      });

      // Create Transaction
      await tx.transaction.create({
        data: {
          assetId: assetId,
          userId: userId,
          action: "CHECK_IN",
          date: new Date(),
          notes: "Self-service return"
        }
      });
    });

    try {
      revalidatePath("/assets");
    } catch (error) {
      if (!process.env.TEST_USER_ID) {
        console.error("Revalidate failed:", error);
      }
    }
    return { success: true };

  } catch (error) {
    console.error("Self return failed:", error);
    return { success: false, error: "Failed to return asset" };
  }
}
