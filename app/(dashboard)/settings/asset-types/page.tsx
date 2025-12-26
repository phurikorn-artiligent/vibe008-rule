import { AssetTypeList } from "@/components/assets/asset-type-list";
import { getAssetTypes } from "@/actions/asset-types";

export default async function AssetTypesPage() {
  const { data: assetTypes } = await getAssetTypes();

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight">Asset Types</h1>
        <p className="text-muted-foreground">
          Manage the categories for your fixed assets.
        </p>
      </div>
      <AssetTypeList
        data={
          assetTypes?.map((type) => ({
            ...type,
            description: type.description ?? undefined,
          })) || []
        }
      />
    </div>
  );
}
