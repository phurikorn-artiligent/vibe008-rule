import { AssetForm } from "@/components/assets/asset-form";
import { getAssetTypes } from "@/actions/asset-types";

export default async function NewAssetPage() {
  const { data: assetTypes } = await getAssetTypes();

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight">Register New Asset</h1>
        <p className="text-muted-foreground">
          Enter the details of the new asset to add it to the inventory.
        </p>
      </div>
      <div className="border rounded-lg p-6 bg-card text-card-foreground shadow-sm">
        <AssetForm 
          assetTypes={assetTypes?.map(type => ({
            ...type,
            description: type.description ?? undefined
          })) || []} 
        />
      </div>
    </div>
  );
}
