"use server";

import prisma from "@/lib/prisma";

export async function getDashboardStats() {
  try {
    const [totalAssets, totalValueResult, inUseCount, availableCount, maintenanceCount] = await prisma.$transaction([
      prisma.asset.count(),
      prisma.asset.aggregate({
        _sum: {
          price: true,
        },
      }),
      prisma.asset.count({
        where: { status: "IN_USE" },
      }),
      prisma.asset.count({
        where: { status: "AVAILABLE" },
      }),
      prisma.asset.count({
        where: { status: "MAINTENANCE" },
      }),
    ]);

    return {
      success: true,
      data: {
        totalAssets,
        totalValue: totalValueResult._sum.price || 0,
        inUseCount,
        availableCount,
        maintenanceCount,
      },
    };
  } catch (error) {
    console.error("Failed to fetch dashboard stats:", error);
    return { success: false, error: "Failed to fetch dashboard stats" };
  }
}

export async function getRecentActivity(limit = 5) {
  try {
    const activity = await prisma.transaction.findMany({
      take: limit,
      orderBy: {
        date: "desc",
      },
      include: {
        asset: true,
        employee: true,
      },
    });

    return { success: true, data: activity };
  } catch (error) {
    console.error("Failed to fetch recent activity:", error);
    return { success: false, error: "Failed to fetch recent activity" };
  }
}
