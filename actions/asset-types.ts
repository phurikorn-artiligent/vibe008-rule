"use server";

import prisma from "@/lib/prisma";
import { assetTypeSchema, AssetTypeValues } from "@/lib/schemas";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth-check";

export async function getAssetTypes() {
  try {
    const assetTypes = await prisma.assetType.findMany({
      orderBy: {
        id: "desc",
      },
    });
    return { success: true, data: assetTypes };
  } catch (error) {
    console.error("Failed to fetch asset types:", error);
    return { success: false, error: "Failed to fetch asset types" };
  }
}

export async function createAssetType(data: AssetTypeValues) {
  try {
    const validated = assetTypeSchema.parse(data);

    await requireAdmin();

    const existing = await prisma.assetType.findUnique({
      where: { name: validated.name },
    });

    if (existing) {
      return { success: false, error: "Asset type with this name already exists" };
    }

    const newType = await prisma.assetType.create({
      data: {
        name: validated.name,
        description: validated.description,
      },
    });

    revalidatePath("/settings/asset-types");
    return { success: true, data: newType };
  } catch (error) {
    console.error("Failed to create asset type:", error);
    return { success: false, error: "Failed to create asset type" };
  }
}

export async function updateAssetType(id: number, data: AssetTypeValues) {
  try {
    const validated = assetTypeSchema.parse(data);

    await requireAdmin();

    const existing = await prisma.assetType.findFirst({
      where: {
        name: validated.name,
        NOT: {
          id: id,
        },
      },
    });

    if (existing) {
      return { success: false, error: "Asset type with this name already exists" };
    }

    const updatedType = await prisma.assetType.update({
      where: { id },
      data: {
        name: validated.name,
        description: validated.description,
      },
    });

    revalidatePath("/settings/asset-types");
    return { success: true, data: updatedType };
  } catch (error) {
    console.error("Failed to update asset type:", error);
    return { success: false, error: "Failed to update asset type" };
  }
}

export async function deleteAssetType(id: number) {
  try {
    await requireAdmin();

    // Check for existing assets
    const assetsCount = await prisma.asset.count({
      where: { typeId: id },
    });

    if (assetsCount > 0) {
      return {
        success: false,
        error: `Cannot delete: ${assetsCount} asset(s) are using this type`,
      };
    }

    await prisma.assetType.delete({
      where: { id },
    });

    revalidatePath("/settings/asset-types");
    return { success: true };
  } catch (error) {
    console.error("Failed to delete asset type:", error);
    return { success: false, error: "Failed to delete asset type" };
  }
}
