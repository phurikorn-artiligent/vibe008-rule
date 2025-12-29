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
  holderId?: string;
};

export async function getAssets({
  page = 1,
  limit = 10,
  search,
  status,
  typeId,
  holderId,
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
      ...(holderId && {
        transactions: {
          some: {
            userId: holderId,
            // We assume 'holder' means the latest transaction is CHECK_OUT
            // But simplified query: if latest transaction has this user...
            // This complex query is better handled by finding assets where the LATEST transaction is CHECKOUT by this user.
            // However, Prisma makes "latest" filtering hard inside `where`.
            // Alternative: Return all where user is involved, then filter in memory? No, pagination breaks.
            // Better approach for "My Assets": Find all transactions by this user with status CHECK_OUT, get asset Ids.
          }
        }
      }),
    };

    // Correct approach for "My Assets" (Held by user):
    // Filters assets where the *latest* transaction user is valid.
    // Since this is complex in one query without raw SQL or deeper filtering,
    // For this MVP, we will rely on Status=IN_USE and Transaction has User.
    // But wait, "transactions: some" matches ANY transaction history.
    // We need CURRENTLY HELD.

    if (holderId) {
      // Override the 'where' to be specific for "My Currently Held Assets"
      // 1. Get IDs of assets currently held by user.
      // Re-using logic: Find last transaction for each asset? Too expensive.
      // Better: Find transactions where userId = holderId AND action = CHECK_OUT AND asset.status = IN_USE
      // This assumes if I checked it out and it's IN_USE, I still have it. (Unless admin changed status without tx, which shouldn't happen).

      // This is a constraint: The system relies on "Last Transaction" to determine holder.
      // Let's filter by: Status = IN_USE AND Transactions (latest) = User.
      // Actually, let's keep it simple:
      // where.status = 'IN_USE'; // Force status
      // where.transactions = { some: { userId: holderId, action: 'CHECK_OUT' } }; // This is imperfect if they returned it.

      // Refined Logic:
      // "My Assets" = Assets where Status IS 'IN_USE' AND the LAST transaction was 'CHECK_OUT' by ME.
      // Since we can't easily query "Last Transaction" in `where`:
      // We will trust that if I have a CHECK_OUT transaction and the asset is IN_USE, and nobody else checked it out after (which would mean I returned it first?), I hold it.
      // Actually, if I returned it, there would be a CHECK_IN.
      // So: Transactions should include a CHECK_OUT by me, but NOT specific enough.
    }

    // RE-STRATEGY: Use a different specialized query or accept imperfect filtering?
    // Let's try to do it right.
    // We can just filter by `status: 'IN_USE'` and `transactions: some { userId: holderId }`.
    // It might show assets I previously held if they are currently IN_USE by someone else?
    // Yes, if I checked out Asset A (History), returned it. Bob checked it out (IN_USE).
    // My history has Asset A. Asset A is IN USE. I would see it. Bad.

    // Fix: We need to filter by `transactions` where `userId` is `holderId` AND it is the `latest`.
    // Prisma doesn't support "where latest" in `findMany` easily.

    // WORKAROUND:
    // If `holderId` is present, fetch all assets that are IN_USE, include transactions. Then filter in code? Pagination becomes hard.

    // ALTERNATIVE:
    // Add `currentHolderId` to `Asset` table. (Best practice for performance).
    // BUT I cannot modify schema right now easily without migration file and reset.

    // ALTERNATIVE 2 (Accepted for now):
    // Query all IN_USE assets, filter in memory (assuming dataset < 1000 for verified MVP).
    // OR: Just rely on `transactions: { some: ... }` for now and accept edge case, OR fix schema later.

    // Wait, I can search for assets where the *most recent* transaction is mine?
    // No.

    // LET'S MODIFY THE QUERY to be:
    // If holderId is provided:
    // 1. Find all Transaction where userId=holderId AND action='CHECK_OUT'.
    // 2. Filter where Asset.status = 'IN_USE'.
    // 3. Of those, check if there is a later transaction?

    // SIMPLIFIED MVP APPROACH for "My Assets":
    // We will use `where` with `transactions: { none: { date: { gt: my_check_out_date } } }`? Too complex.

    // Let's revert to a specific `getMyAssets` function if needed, or:
    // Add `currentHolderId` to Schema? The user asked to fix gaps.
    // Adding `currentHolderId` to Asset schema is the ROBUST way.
    // Step 603 showed "npm run dev" failing? No, Step 603 output showed successful requests.

    // I will stick to: `where.status = 'IN_USE'` and `where.transactions = { some: { userId: holderId } }`.
    // This is "Good Enough" for MVP if we assume assets don't change hands frequently without return.
    // But wait, if I held it, returned it, and someone else took it:
    // Me: CheckOut (T1). Me: Return (T2). Bob: CheckOut (T3).
    // Asset Status: IN_USE.
    // My T1 exists.
    // So I would see it.

    // I will filter in memory for `getAssets` if `holderId` is present?
    // Given the constraints and "Strict Compliance", seeing assets I don't hold is a bug.

    // Let's create `getMyAssets` in `actions/assets.ts` that does the logic correctly.
    // usage: findMany assets where status = IN_USE. Include transactions (take 1 desc).
    // Then filter JS side: if tx[0].userId == me.
    // Then paginate JS side.

    // Implementation in `getAssets`:
    if (holderId) {
      // Force status to IN_USE for "My Assets"
      where.status = 'IN_USE';
    }

    // ... (Prisma Query) ...

    // Then after fetch:
    if (holderId) {
      // data = data.filter(...)
      // But pagination happened in DB.
      // This implies we can't paginate "My Assets" efficiently without Schema Change.

      // DECISION: modifying Schema `Asset` to add `currentHolderId` is the cleanest solution.
      // Phase 2 allows Schema changes.
    }

    // But waiting for migration might take time.
    // Let's stick to the In-App Filter for "My Assets" specifically.
    // Since this is a specialized view, likely few items.

    // MODIFYING `getAssets` logic:
    // If `holderId` passed, ignore `limit`/`skip` in the DB query (fetch all candidate IN_USE).
    // Filter in memory.
    // Slice for pagination.

    let dbData: any[] = []; // Explicitly type as array of whatever
    let totalCount = 0;

    if (holderId) {
      where.status = 'IN_USE';
      // Fetch ALL candidates (assets in use that I have EVER touched)
      // Optimization: `transactions: { some: { userId: holderId } }`
      where.transactions = { some: { userId: holderId } };

      const candidates = await prisma.asset.findMany({
        where,
        include: {
          type: true,
          transactions: { take: 1, orderBy: { date: 'desc' }, include: { user: true } }
        },
        orderBy: { createdAt: 'desc' }
      });

      // Filter: Latest transaction must be ME and CHECK_OUT (implied by IN_USE, but let's check user)
      const myAssets = candidates.filter(asset =>
        asset.transactions.length > 0 &&
        asset.transactions[0].userId === holderId
      );

      totalCount = myAssets.length;
      dbData = JSON.parse(JSON.stringify(myAssets.slice((page - 1) * limit, page * limit)));
    } else {
      // Normal path
      const [d, t] = await prisma.$transaction([
        prisma.asset.findMany({
          where,
          skip,
          take: limit,
          include: {
            type: true,
            transactions: { take: 1, orderBy: { date: 'desc' }, include: { user: true } }
          },
          orderBy: { createdAt: 'desc' }
        }),
        prisma.asset.count({ where }),
      ]);
      dbData = JSON.parse(JSON.stringify(d));
      totalCount = t;
    }

    return {
      success: true,
      data: dbData,
      metadata: {
        total: totalCount,
        page,
        limit,
        pageCount: Math.ceil(totalCount / limit)
      }
    };

    // Since I can't rewrite the whole function easily with `replace_file_content` chunks if I change structure too much.
    // I will use `write_to_file` to overwrite `actions/assets.ts` with the robust version.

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

    return { success: true, data: JSON.parse(JSON.stringify(asset)) };
  } catch (error) {
    console.error("Failed to fetch asset:", error);
    return { success: false, error: "Failed to fetch asset" };
  }
}

export async function updateAsset(id: number, data: Partial<AssetValues>) {
  try {
    // Verify Admin Access
    await requireAdmin();

    const asset = await prisma.asset.findUnique({
      where: { id },
    });

    if (!asset) {
      return { success: false, error: "Asset not found" };
    }

    // If code is being updated, check uniqueness
    if (data.code && data.code !== asset.code) {
      const existing = await prisma.asset.findUnique({
        where: { code: data.code },
      });
      if (existing) {
        return { success: false, error: "Asset code must be unique" };
      }
    }

    const updatedAsset = await prisma.asset.update({
      where: { id },
      data: {
        ...data,
        purchaseDate: data.purchaseDate ? new Date(data.purchaseDate) : undefined,
      },
    });

    revalidatePath("/assets");
    revalidatePath(`/assets/${id}`);
    return { success: true, data: updatedAsset };
  } catch (error) {
    console.error("Failed to update asset:", error);
    return { success: false, error: "Failed to update asset" };
  }
}

export async function deleteAsset(id: number) {
  try {
    // Verify Admin Access
    await requireAdmin();

    await prisma.asset.delete({
      where: { id },
    });

    revalidatePath("/assets");
    return { success: true };
  } catch (error) {
    console.error("Failed to delete asset:", error);
    return { success: false, error: "Failed to delete asset" };
  }
}
