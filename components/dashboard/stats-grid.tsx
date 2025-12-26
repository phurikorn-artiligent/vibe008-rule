import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Activity, Box, CheckCircle, Clock, DollarSign } from "lucide-react";
import Link from "next/link";

interface StatsGridProps {
  stats: {
    totalAssets: number;
    totalValue: number | any; // Prisma Decimal
    inUseCount: number;
    availableCount: number;
    maintenanceCount: number;
  };
}

export function StatsGrid({ stats }: StatsGridProps) {
  const formattedValue = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(Number(stats.totalValue));

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Value</CardTitle>
          <DollarSign className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{formattedValue}</div>
          <p className="text-xs text-muted-foreground">
            Total asset valuation
          </p>
        </CardContent>
      </Card>
      
      <Link href="/assets">
        <Card className="hover-lift glass hover:bg-white/80 dark:hover:bg-black/60 cursor-pointer h-full border-l-4 border-l-primary">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Assets</CardTitle>
            <Box className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
            <div className="text-2xl font-bold">{stats.totalAssets}</div>
            <p className="text-xs text-muted-foreground">
                Assets in inventory
            </p>
            </CardContent>
        </Card>
      </Link>

      <Link href="/assets?status=IN_USE">
        <Card className="hover-lift glass hover:bg-white/80 dark:hover:bg-black/60 cursor-pointer h-full border-l-4 border-l-sky-500">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">In Use</CardTitle>
            <Activity className="h-4 w-4 text-sky-500" />
            </CardHeader>
            <CardContent>
            <div className="text-2xl font-bold">{stats.inUseCount}</div>
            <p className="text-xs text-muted-foreground">
                Currently assigned
            </p>
            </CardContent>
        </Card>
      </Link>

      <Link href="/assets?status=AVAILABLE">
        <Card className="hover-lift glass hover:bg-white/80 dark:hover:bg-black/60 cursor-pointer h-full border-l-4 border-l-emerald-500">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Available</CardTitle>
            <CheckCircle className="h-4 w-4 text-emerald-500" />
            </CardHeader>
            <CardContent>
            <div className="text-2xl font-bold">{stats.availableCount}</div>
            <p className="text-xs text-muted-foreground">
                Ready for assignment
            </p>
            </CardContent>
        </Card>
      </Link>

      <Link href="/assets?status=MAINTENANCE">
        <Card className="hover-lift glass hover:bg-white/80 dark:hover:bg-black/60 cursor-pointer h-full border-l-4 border-l-amber-500">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Maintenance</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
            <div className="text-2xl font-bold">{stats.maintenanceCount}</div>
            <p className="text-xs text-muted-foreground">
                Under repair
            </p>
            </CardContent>
        </Card>
      </Link>
    </div>
  );
}
