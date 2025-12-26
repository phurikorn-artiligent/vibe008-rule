"use server";

import prisma from "@/lib/prisma";
import { Prisma } from "@prisma/client";
import { assetSchema, AssetValues } from "@/lib/schemas";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth-check";

export async function createAsset(data: AssetValues) {
  try {
    const validated = assetSchema.parse(data);

    // Verify Admin Access
    await requireAdmin();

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

export type GetAssetsParams = {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
  typeId?: number;
};

export async function getAssets({
  page = 1,
  limit = 10,
  search,
  status,
  typeId,
}: GetAssetsParams) {
  try {
    const skip = (page - 1) * limit;

    const where: Prisma.AssetWhereInput = {
      ...(search && {
        OR: [
          { name: { contains: search, mode: "insensitive" } },
          { code: { contains: search, mode: "insensitive" } },
        ],
      }),
      ...(status && { status: status as any }),
      ...(typeId && { typeId: typeId }),
    };

    const [data, total] = await prisma.$transaction([
      prisma.asset.findMany({
        where,
        skip,
        take: limit,
        include: {
          type: true,
          transactions: {
            take: 1,
            orderBy: {
              date: "desc",
            },
            include: {
              user: true,
            },
          },
        },
        orderBy: {
          createdAt: "desc",
        },
      }),
      prisma.asset.count({ where }),
    ]);

    return {
      success: true,
      data,
      metadata: {
        total,
        page,
        limit,
        pageCount: Math.ceil(total / limit),
      },
    };
  } catch (error) {
    console.error("Failed to fetch assets:", error);
    return { success: false, error: "Failed to fetch assets" };
  }
}

export async function getAssetById(id: number) {
  try {
    const asset = await prisma.asset.findUnique({
      where: { id },
      include: {
        type: true,
        transactions: {
          take: 5,
          orderBy: {
            date: "desc",
          },
          include: {
            user: true
          }
        },
      },
    });

    if (!asset) {
      return { success: false, error: "Asset not found" };
    }

    return { success: true, data: asset };
  } catch (error) {
    console.error("Failed to fetch asset:", error);
    return { success: false, error: "Failed to fetch asset" };
  }
}
