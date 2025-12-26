"use client";

import { Asset, AssetType } from "@prisma/client";
import { format } from "date-fns";
import { Edit, Eye, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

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

interface AssetTableProps {
  data: (Asset & { 
      type: AssetType;
      transactions?: any[]; // Using any[] to avoid complex nested type errors for now, but in prod should be specific
  })[];
  metadata: {
    total: number;
    page: number;
    limit: number;
    pageCount: number;
  };
}

export function AssetTable({ data, metadata }: AssetTableProps) {
  const router = useRouter();

  const handlePageChange = (page: number) => {
    const params = new URLSearchParams(window.location.search);
    params.set("page", page.toString());
    router.push(`?${params.toString()}`);
  };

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
    <div className="space-y-4">
      <div className="border rounded-md">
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
                    {asset.status === "IN_USE" && asset.transactions && asset.transactions[0]?.employee ? (
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-sm">
                            {asset.transactions[0].employee.firstName} {asset.transactions[0].employee.lastName}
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
                      <Button variant="ghost" size="icon" title="Edit">
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-red-500 hover:text-red-600"
                        title="Delete"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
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
             {/* Simple pagination: show current, prev, next. 
                 For robust pagination we'd generate page numbers dynamically. */}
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
