"use server";

import prisma from "@/lib/prisma";
import { assetSchema, AssetValues } from "@/lib/schemas";
import { revalidatePath } from "next/cache";

export async function createAsset(data: AssetValues) {
  try {
    const validated = assetSchema.parse(data);

    // Check for unique code
    const existing = await prisma.asset.findUnique({
      where: { code: validated.code },
    });

    if (existing) {
      return { success: false, error: "Asset code must be unique" };
    }

    const newAsset = await prisma.asset.create({
      data: {
        code: validated.code,
        name: validated.name,
        typeId: validated.typeId,
        serialNumber: validated.serialNumber,
        status: validated.status,
        purchaseDate: validated.purchaseDate,
        price: validated.price,
      },
      include: {
        type: true,
      },
    });

    revalidatePath("/assets");
    return { success: true, data: newAsset };
  } catch (error) {
    console.error("Failed to create asset:", error);
    return { success: false, error: "Failed to create asset" };
  }
}
