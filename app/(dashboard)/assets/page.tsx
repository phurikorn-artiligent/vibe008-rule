import { Suspense } from "react";
import { z } from "zod";

import { getAssets } from "@/actions/assets";
import { getAssetTypes } from "@/actions/asset-types";
import { AssetFilters } from "@/components/assets/asset-filters";
import { AssetTable } from "@/components/assets/asset-table";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import Link from "next/link";
import { Skeleton } from "@/components/ui/skeleton";

const searchParamsSchema = z.object({
  page: z.coerce.number().default(1),
  limit: z.coerce.number().default(10),
  search: z.string().optional(),
  status: z.string().optional(),
  typeId: z.coerce.number().optional(),
});

import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export default async function AssetsPage(props: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const searchParams = await props.searchParams;
  const parsedParams = searchParamsSchema.parse(searchParams);

  const session = await getServerSession(authOptions);
  const role = session?.user?.role;
  const userId = session?.user?.id;

  const { data: assets, metadata } = await getAssets(parsedParams);
  const { data: assetTypes } = await getAssetTypes(); // Fetch for the strict filter

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Asset Inventory</h1>
          <p className="text-muted-foreground">
            Manage and track all fixed assets in the system.
          </p>
        </div>
        {role === 'ADMIN' && (
            <Button asChild>
            <Link href="/assets/new">
                <Plus className="mr-2 h-4 w-4" />
                Register New Asset
            </Link>
            </Button>
        )}
      </div>

      <div className="bg-card border rounded-lg p-6 shadow-sm">
        <Suspense fallback={<AssetTableSkeleton />}>
           <AssetFilters assetTypes={assetTypes || []} />
           <AssetTable 
             data={assets || []} 
             metadata={metadata || { total: 0, page: 1, limit: 10, pageCount: 0 }}
             role={role}
             userId={userId}
           />
        </Suspense>
      </div>
    </div>
  );
}

function AssetTableSkeleton() {
  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <Skeleton className="h-10 w-full sm:w-[300px]" />
        <div className="flex gap-4">
           <Skeleton className="h-10 w-[180px]" />
           <Skeleton className="h-10 w-[200px]" />
        </div>
      </div>
      <div className="space-y-2">
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-16 w-full" />
        <Skeleton className="h-16 w-full" />
        <Skeleton className="h-16 w-full" />
        <Skeleton className="h-16 w-full" />
      </div>
    </div>
  )
}
