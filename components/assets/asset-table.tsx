"use client";

import * as React from "react";

import { Asset, AssetType } from "@prisma/client";
import { format } from "date-fns";
import { Edit, Eye, Trash2, ArrowUpRight, ArrowDownLeft } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import { selfCheckOut, selfCheckIn } from "@/actions/self-service";

import { deleteAsset } from "@/actions/assets";

interface AssetTableProps {
  data: (Asset & { 
      type: AssetType;
      transactions?: any[]; 
  })[];
  metadata: {
    total: number;
    page: number;
    limit: number;
    pageCount: number;
  };
  role?: string;
  userId?: string;
}

export function AssetTable({ data, metadata, role, userId }: AssetTableProps) {
  const router = useRouter();
  const [isPending, startTransition] = React.useTransition();

  const handlePageChange = (page: number) => {
    const params = new URLSearchParams(window.location.search);
    params.set("page", page.toString());
    router.push(`?${params.toString()}`);
  };

  const handleDelete = async (assetId: number) => {
    if (!window.confirm("Are you sure you want to delete this asset?")) return;
    
    startTransition(async () => {
        const result = await deleteAsset(assetId);
        if (result.success) {
            toast.success("Asset deleted successfully");
        } else {
            toast.error(result.error || "Failed to delete asset");
        }
    });
  };

  const handleCheckOut = async (assetId: number) => {
    const result = await selfCheckOut(assetId);
    if (result.success) {
      toast.success("Asset checked out successfully");
      router.refresh();
    } else {
      toast.error(result.error);
    }
  };

  const handleCheckIn = async (assetId: number) => {
    const result = await selfCheckIn(assetId);
    if (result.success) {
        toast.success("Asset returned successfully");
        router.refresh();
    } else {
        toast.error(result.error);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "AVAILABLE":
        return "badge-soft badge-soft-success";
      case "IN_USE":
        return "badge-soft badge-soft-info";
      case "MAINTENANCE":
        return "badge-soft badge-soft-warning";
      case "RETIRED":
        return "badge-soft badge-soft-danger";
      default:
        return "badge-soft badge-soft-neutral";
    }
  };

  return (
    <div className="space-y-4">
      {/* Desktop Table View */}
      <div className="hidden md:block border rounded-md">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Code</TableHead>
              <TableHead>Name</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Holder</TableHead>
              <TableHead>Price</TableHead>
              <TableHead>Purchase Date</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} className="h-24 text-center">
                  No assets found.
                </TableCell>
              </TableRow>
            ) : (
              data.map((asset) => (
                <TableRow key={asset.id}>
                  <TableCell className="font-medium">{asset.code}</TableCell>
                  <TableCell>{asset.name}</TableCell>
                  <TableCell>{asset.type.name}</TableCell>
                  <TableCell>
                    <Badge
                      className={getStatusColor(asset.status)}
                      variant="outline"
                    >
                      {asset.status.replace("_", " ")}
                    </Badge>
                  </TableCell>
                  <TableCell>
                     {/* Updated accessor to check for user relation instead of employee */}
                    {asset.status === "IN_USE" && asset.transactions && asset.transactions[0]?.user ? (
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-sm">
                            {asset.transactions[0].user.name || asset.transactions[0].user.email}
                        </span>
                      </div>
                    ) : (
                      <span className="text-muted-foreground text-xs">-</span>
                    )}
                  </TableCell>
                  <TableCell>
                    {asset.price
                      ? new Intl.NumberFormat("en-US", {
                          style: "currency",
                          currency: "USD",
                          currencyDisplay: "narrowSymbol", 
                        }).format(Number(asset.price))
                      : "-"}
                  </TableCell>
                  <TableCell>
                    {asset.purchaseDate
                      ? format(new Date(asset.purchaseDate), "PP")
                      : "-"}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        asChild
                        title="View Details"
                      >
                        <Link href={`/assets/${asset.id}`}>
                          <Eye className="h-4 w-4" />
                        </Link>
                      </Button>

                      {/* Admin Actions */}
                      {role === 'ADMIN' && (
                        <>
                          <Button variant="ghost" size="icon" title="Edit">
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="text-red-500 hover:text-red-600"
                            title="Delete"
                            onClick={() => handleDelete(asset.id)}
                            disabled={isPending}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </>
                      )}

                      {/* Employee Self-Service Actions */}
                      {role !== 'ADMIN' && (
                        <>
                           {asset.status === 'AVAILABLE' && (
                                <Button 
                                    variant="outline" 
                                    size="sm" 
                                    onClick={() => handleCheckOut(asset.id)}
                                    className="h-8 border-dashed"
                                >
                                    <ArrowUpRight className="mr-1 h-3 w-3" />
                                    Check Out
                                </Button>
                           )}
                           {asset.status === 'IN_USE' && 
                            asset.transactions && 
                            asset.transactions[0]?.userId === userId && (
                                <Button 
                                    variant="outline" 
                                    size="sm" 
                                    onClick={() => handleCheckIn(asset.id)}
                                    className="h-8 border-dashed text-green-600 hover:text-green-700 hover:bg-green-50"
                                >
                                    <ArrowDownLeft className="mr-1 h-3 w-3" />
                                    Return
                                </Button>
                           )}
                        </>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Mobile Card View */}
      <div className="grid grid-cols-1 gap-4 md:hidden">
        {data.length === 0 ? (
          <div className="text-center p-8 border rounded-md text-muted-foreground bg-muted/20">
            No assets found.
          </div>
        ) : (
          data.map((asset) => (
            <Card key={asset.id} className="overflow-hidden">
                <CardHeader className="pb-2">
                    <div className="flex justify-between items-start">
                        <div className="space-y-1">
                            <CardTitle className="text-base">{asset.name}</CardTitle>
                            <CardDescription className="font-mono text-xs">{asset.code}</CardDescription>
                        </div>
                        <Badge
                            className={getStatusColor(asset.status)}
                            variant="outline"
                        >
                            {asset.status.replace("_", " ")}
                        </Badge>
                    </div>
                </CardHeader>
                <CardContent className="pb-2 text-sm space-y-2">
                    <div className="flex justify-between py-1 border-b border-border/50">
                        <span className="text-muted-foreground">Type</span>
                        <span className="font-medium">{asset.type.name}</span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-border/50">
                         <span className="text-muted-foreground">Price</span>
                         <span>
                             {asset.price
                              ? new Intl.NumberFormat("en-US", {
                                  style: "currency",
                                  currency: "USD",
                                  currencyDisplay: "narrowSymbol", 
                                }).format(Number(asset.price))
                              : "-"}
                         </span>
                    </div>
                    {asset.status === "IN_USE" && asset.transactions && asset.transactions[0]?.user && (
                         <div className="flex justify-between py-1 border-b border-border/50">
                             <span className="text-muted-foreground">Holder</span>
                             <span className="font-medium">
                                 {asset.transactions[0].user.name || asset.transactions[0].user.email}
                             </span>
                         </div>
                    )}
                </CardContent>
                <CardFooter className="pt-2 bg-muted/20 flex justify-end gap-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        asChild
                        title="View Details"
                      >
                        <Link href={`/assets/${asset.id}`}>
                          <Eye className="h-4 w-4" />
                        </Link>
                      </Button>

                      {/* Admin Actions */}
                      {role === 'ADMIN' && (
                        <>
                          <Button variant="ghost" size="icon" title="Edit">
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="text-red-500 hover:text-red-600"
                            title="Delete"
                            onClick={() => handleDelete(asset.id)}
                            disabled={isPending}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </>
                      )}

                      {/* Employee Self-Service Actions */}
                      {role !== 'ADMIN' && (
                        <>
                           {asset.status === 'AVAILABLE' && (
                                <Button 
                                    variant="outline" 
                                    size="sm" 
                                    onClick={() => handleCheckOut(asset.id)}
                                    className="h-8 border-dashed"
                                >
                                    <ArrowUpRight className="mr-1 h-3 w-3" />
                                    Check Out
                                </Button>
                           )}
                           {asset.status === 'IN_USE' && 
                            asset.transactions && 
                            asset.transactions[0]?.userId === userId && (
                                <Button 
                                    variant="outline" 
                                    size="sm" 
                                    onClick={() => handleCheckIn(asset.id)}
                                    className="h-8 border-dashed text-green-600 hover:text-green-700 hover:bg-green-50"
                                >
                                    <ArrowDownLeft className="mr-1 h-3 w-3" />
                                    Return
                                </Button>
                           )}
                        </>
                      )}
                </CardFooter>
            </Card>
          ))
        )}
      </div>

      {metadata.pageCount > 1 && (
        <Pagination>
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious
                href="#"
                onClick={(e: React.MouseEvent) => {
                  e.preventDefault();
                  if (metadata.page > 1) handlePageChange(metadata.page - 1);
                }}
                className={
                  metadata.page <= 1 ? "pointer-events-none opacity-50" : ""
                }
              />
            </PaginationItem>
            
            <PaginationItem>
               <span className="text-sm text-muted-foreground px-4">
                 Page {metadata.page} of {metadata.pageCount}
               </span>
            </PaginationItem>

            <PaginationItem>
              <PaginationNext
                href="#"
                onClick={(e: React.MouseEvent) => {
                  e.preventDefault();
                  if (metadata.page < metadata.pageCount)
                    handlePageChange(metadata.page + 1);
                }}
                className={
                  metadata.page >= metadata.pageCount
                    ? "pointer-events-none opacity-50"
                    : ""
                }
              />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      )}
    </div>
  );
}
