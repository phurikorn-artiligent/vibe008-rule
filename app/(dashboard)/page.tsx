import { getDashboardStats, getRecentActivity } from "@/actions/dashboard";
import GradientText from "@/components/ui/gradient-text";
import { RecentActivityTable } from "@/components/dashboard/recent-activity-table";
import { StatsGrid } from "@/components/dashboard/stats-grid";
import { Separator } from "@/components/ui/separator";

export default async function DashboardPage() {
  const [statsResult, activityResult] = await Promise.all([
    getDashboardStats(),
    getRecentActivity(5)
  ]);

  const stats = statsResult.success && statsResult.data ? statsResult.data : {
    totalAssets: 0,
    totalValue: 0,
    inUseCount: 0,
    availableCount: 0,
    maintenanceCount: 0
  };

  const activity = activityResult.success && activityResult.data ? activityResult.data : [];

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-2 mb-2">
            <GradientText 
                colors={["#2563EB", "#3b82f6", "#60a5fa", "#2563EB"]}
                animationSpeed={6}
                showBorder={false}
                className="text-3xl font-bold tracking-tight px-0"
            >
                Dashboard
            </GradientText>
        </div>
        <p className="text-muted-foreground">
          Overview of your asset inventory and operations.
        </p>
      </div>
      <Separator />
      
      <StatsGrid stats={stats} />
      
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <div className="col-span-4">
            <RecentActivityTable transactions={activity as any} />
        </div>
        {/* Placeholder for future charts or quick actions */}
        <div className="col-span-3">
             {/* Future: Asset Distribution Chart */}
        </div>
      </div>
    </div>
  );
}
