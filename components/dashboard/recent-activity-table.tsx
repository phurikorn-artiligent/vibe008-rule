import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
  } from "@/components/ui/table";
  import { Badge } from "@/components/ui/badge";
  import { format } from "date-fns";
  import { Asset, Employee, Transaction } from "@prisma/client";
  import Link from "next/link";
  import { Button } from "@/components/ui/button";
  import { ArrowRight } from "lucide-react";
  
  type TransactionWithDetails = Transaction & {
    asset: Asset;
    employee: Employee;
  };
  
  interface RecentActivityTableProps {
    transactions: TransactionWithDetails[];
  }
  
  export function RecentActivityTable({ transactions }: RecentActivityTableProps) {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
            <h3 className="text-lg font-medium">Recent Activity</h3>
            {/* Link to full log if implemented later */}
        </div>
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Action</TableHead>
                <TableHead>Asset</TableHead>
                <TableHead>Employee</TableHead>
                <TableHead>Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {transactions.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="h-24 text-center">
                    No recent activity.
                  </TableCell>
                </TableRow>
              ) : (
                transactions.map((tx) => (
                  <TableRow key={tx.id}>
                    <TableCell>
                      <Badge variant={tx.action === "CHECK_OUT" ? "default" : "secondary"}>
                        {tx.action.replace("_", " ")}
                      </Badge>
                    </TableCell>
                    <TableCell className="font-medium">
                        <Link href={`/assets/${tx.assetId}`} className="hover:underline">
                            {tx.asset.code}
                        </Link>
                    </TableCell>
                    <TableCell>
                      {tx.employee.firstName} {tx.employee.lastName}
                    </TableCell>
                    <TableCell>{format(new Date(tx.date), "MMM d, yyyy")}</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    );
  }
  
