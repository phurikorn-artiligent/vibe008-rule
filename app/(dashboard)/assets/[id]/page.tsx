import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft, Edit, Calendar, Hash, Tag, DollarSign, Laptop } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getAssetById } from "@/actions/assets";
import { format } from "date-fns";

export default async function AssetDetailPage(props: {
  params: Promise<{ id: string }>;
}) {
  const params = await props.params;
  const assetId = Number(params.id);

  if (isNaN(assetId)) {
    notFound();
  }

  const result = await getAssetById(assetId);

  if (!result.success || !result.data) {
    notFound();
  }

  const asset = result.data;

  const getStatusColor = (status: string) => {
    switch (status) {
      case "AVAILABLE":
        return "bg-green-500/10 text-green-500 hover:bg-green-500/20";
      case "IN_USE":
        return "bg-blue-500/10 text-blue-500 hover:bg-blue-500/20";
      case "MAINTENANCE":
        return "bg-yellow-500/10 text-yellow-500 hover:bg-yellow-500/20";
      case "RETIRED":
        return "bg-red-500/10 text-red-500 hover:bg-red-500/20";
      default:
        return "bg-gray-500/10 text-gray-500";
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/assets">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div className="flex-1">
          <h1 className="text-2xl font-bold tracking-tight">{asset.name}</h1>
          <p className="text-muted-foreground">{asset.code}</p>
        </div>
        <Button asChild>
          <Link href={`/assets/${asset.id}/edit`}>
            <Edit className="mr-2 h-4 w-4" />
            Edit Asset
          </Link>
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>Asset Information</CardTitle>
            <CardDescription>Detailed information about this asset.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <span className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                  <Tag className="h-4 w-4" />
                  Asset Type
                </span>
                <p>{asset.type.name}</p>
              </div>
              <div className="space-y-1">
                <span className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                  <Hash className="h-4 w-4" />
                  Serial Number
                </span>
                <p>{asset.serialNumber || "N/A"}</p>
              </div>
              <div className="space-y-1">
                <span className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                  <DollarSign className="h-4 w-4" />
                  Price
                </span>
                <p>
                  {asset.price
                    ? new Intl.NumberFormat("en-US", {
                        style: "currency",
                        currency: "USD",
                      }).format(Number(asset.price))
                    : "N/A"}
                </p>
              </div>
              <div className="space-y-1">
                <span className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  Purchase Date
                </span>
                <p>
                  {asset.purchaseDate
                    ? format(new Date(asset.purchaseDate), "PPP")
                    : "N/A"}
                </p>
              </div>
            </div>

            <Separator />

            <div>
              <h3 className="font-semibold mb-2">Status</h3>
              <Badge
                className={getStatusColor(asset.status)}
                variant="outline"
              >
                {asset.status.replace("_", " ")}
              </Badge>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
            <CardDescription>Latest transactions for this asset.</CardDescription>
          </CardHeader>
          <CardContent>
            {asset.transactions && asset.transactions.length > 0 ? (
              <div className="space-y-4">
                {asset.transactions.map((tx) => (
                  <div key={tx.id} className="text-sm">
                    <div className="flex justify-between items-start mb-1">
                      <span className="font-medium">{tx.action.replace("_", " ")}</span>
                      <span className="text-muted-foreground text-xs">
                        {format(new Date(tx.date), "MMM d")}
                      </span>
                    </div>
                    <p className="text-muted-foreground">
                      {tx.action === "CHECK_OUT"
                        ? `Assigned to ${tx.employee.firstName} ${tx.employee.lastName}`
                        : "Returned"}
                    </p>
                    <Separator className="mt-2" />
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">No recent activity.</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
