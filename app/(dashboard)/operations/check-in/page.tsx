import { getAssets } from "@/actions/assets";
import { CheckInForm } from "@/components/transactions/check-in-form";
import { Separator } from "@/components/ui/separator";

export default async function CheckInPage() {
  // Fetch checked-out assets only
  const { data: assets } = await getAssets({ status: "IN_USE", limit: 100 });

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-medium">Check-in Asset</h3>
        <p className="text-sm text-muted-foreground">
          Process the return of an asset.
        </p>
      </div>
      <Separator />
      <CheckInForm assets={assets || []} />
    </div>
  );
}
