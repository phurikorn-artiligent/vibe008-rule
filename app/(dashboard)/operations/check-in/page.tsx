import { getAssets } from "@/actions/assets";
import { CheckInForm } from "@/components/transactions/check-in-form";
import { Separator } from "@/components/ui/separator";
import GradientText from "@/components/ui/gradient-text";

export default async function CheckInPage() {
  // Fetch checked-out assets only
  const { data: assets } = await getAssets({ status: "IN_USE", limit: 100 });

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-2 mb-2">
            <GradientText 
                colors={["#22c55e", "#10b981", "#22c55e"]}
                animationSpeed={6}
                showBorder={false}
                className="text-2xl font-bold tracking-tight px-0"
            >
                Check-in Asset
            </GradientText>
        </div>
        <p className="text-muted-foreground">
          Process the return of an asset.
        </p>
      </div>
      <Separator />
      <div className="glass p-6 rounded-xl border border-white/20">
        <CheckInForm assets={assets || []} />
      </div>
    </div>
  );
}
