import { getEmployees } from "@/actions/employees";
import { getAssets } from "@/actions/assets";
import { CheckOutForm } from "@/components/transactions/check-out-form";
import { Separator } from "@/components/ui/separator";

export default async function CheckOutPage() {
  // Fetch available assets only
  const { data: assets } = await getAssets({ status: "AVAILABLE", limit: 100 });
  const { data: employees } = await getEmployees();

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-medium">Check-out Asset</h3>
        <p className="text-sm text-muted-foreground">
          Assign an asset to an employee.
        </p>
      </div>
      <Separator />
      <CheckOutForm 
        assets={assets || []} 
        employees={employees || []} 
      />
    </div>
  );
}
