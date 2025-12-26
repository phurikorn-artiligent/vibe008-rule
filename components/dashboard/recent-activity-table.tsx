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
            <h3 className="text-lg font-medium text-foreground/80">Recent Activity</h3>
        </div>
        <div className="rounded-xl overflow-hidden glass border border-white/20 dark:border-white/10">
          <Table>
            <TableHeader className="bg-slate-50/50 dark:bg-slate-900/50">
              <TableRow className="hover:bg-transparent border-b border-sidebar-border">
                <TableHead className="font-semibold text-muted-foreground">Action</TableHead>
                <TableHead className="font-semibold text-muted-foreground">Asset</TableHead>
                <TableHead className="font-semibold text-muted-foreground">Employee</TableHead>
                <TableHead className="font-semibold text-muted-foreground">Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {transactions.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="h-24 text-center text-muted-foreground">
                    No recent activity.
                  </TableCell>
                </TableRow>
              ) : (
                transactions.map((tx) => (
                  <TableRow key={tx.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/50 border-b border-sidebar-border last:border-0 transition-colors">
                    <TableCell>
                      <Badge 
                        variant="secondary" 
                        className={
                            tx.action === "CHECK_OUT" 
                            ? "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300 hover:bg-blue-100/80" 
                            : "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300 hover:bg-green-100/80"
                        }
                      >
                        {tx.action.replace("_", " ")}
                      </Badge>
                    </TableCell>
                    <TableCell className="font-medium">
                        <Link href={`/assets/${tx.assetId}`} className="text-primary hover:underline underline-offset-4 decoration-primary/30">
                            {tx.asset.code}
                        </Link>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {tx.employee.firstName} {tx.employee.lastName}
                    </TableCell>
                    <TableCell className="text-muted-foreground text-sm">{format(new Date(tx.date), "MMM d, yyyy")}</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    );
  }
  
