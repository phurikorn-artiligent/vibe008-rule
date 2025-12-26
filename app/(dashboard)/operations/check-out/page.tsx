import { getEmployees } from "@/actions/employees";
import { getAssets } from "@/actions/assets";
import { CheckOutForm } from "@/components/transactions/check-out-form";
import { Separator } from "@/components/ui/separator";
import GradientText from "@/components/ui/gradient-text";

export default async function CheckOutPage() {
  // Fetch available assets only
  const { data: assets } = await getAssets({ status: "AVAILABLE", limit: 100 });
  const { data: employees } = await getEmployees();

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-2 mb-2">
            <GradientText 
                colors={["#f97316", "#ef4444", "#f97316"]} 
                animationSpeed={6}
                showBorder={false}
                className="text-2xl font-bold tracking-tight px-0"
            >
                Check-out Asset
            </GradientText>
        </div>
        <p className="text-muted-foreground">
          Assign an asset to an employee.
        </p>
      </div>
      <Separator />
      <div className="glass p-6 rounded-xl border border-white/20">
        <CheckOutForm 
            assets={assets || []} 
            employees={employees || []} 
        />
      </div>
    </div>
  );
}
