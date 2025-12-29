import { Suspense } from "react";
import { z } from "zod";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getAssets } from "@/actions/assets";
import { getAssetTypes } from "@/actions/asset-types";
import { AssetTable } from "@/components/assets/asset-table";
import { Skeleton } from "@/components/ui/skeleton";

const searchParamsSchema = z.object({
  page: z.coerce.number().default(1),
  limit: z.coerce.number().default(10),
  search: z.string().optional(),
  typeId: z.coerce.number().optional(),
});

export default async function MyAssetsPage(props: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const searchParams = await props.searchParams;
  const parsedParams = searchParamsSchema.parse(searchParams);

  const session = await getServerSession(authOptions);
  const userId = session?.user?.id;
  const role = session?.user?.role;

  // Fetch only assets held by current user
  const { data: assets, metadata } = await getAssets({
      ...parsedParams,
      holderId: userId,
  });
  
  // Need types for filter if we want to filter specific types in My Assets?
  // User might want to filter "My Computers" vs "My Furniture".
  // Pass types but maybe hide Status filter because they are all IN_USE?
  // My Assets implies IN_USE.
  const { data: assetTypes } = await getAssetTypes();

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">My Assets</h1>
          <p className="text-muted-foreground">
            Assets currently assigned to you.
          </p>
        </div>
      </div>

      <div className="bg-card border rounded-lg p-6 shadow-sm">
        <Suspense fallback={<AssetTableSkeleton />}>
           {/* We can reuse AssetTable but we might want to hide Status filter or pre-set it. 
               For now, standard table is fine, it will just show IN_USE assets.
           */}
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
