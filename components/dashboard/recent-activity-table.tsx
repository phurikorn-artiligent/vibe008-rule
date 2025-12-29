import {
  Card,
  CardContent,
} from "@/components/ui/card";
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
  import { Asset, User, Transaction } from "@prisma/client";
  import Link from "next/link";
  import { Button } from "@/components/ui/button";
  import { ArrowRight } from "lucide-react";
  
  type TransactionWithDetails = Transaction & {
    asset: Asset;
    user: User;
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
        <div className="hidden md:block rounded-xl overflow-hidden glass border border-white/20 dark:border-white/10">
          <Table>
            <TableHeader className="bg-slate-50/50 dark:bg-slate-900/50">
              <TableRow className="hover:bg-transparent border-b border-sidebar-border">
                <TableHead className="font-semibold text-muted-foreground">Action</TableHead>
                <TableHead className="font-semibold text-muted-foreground">Asset</TableHead>
                <TableHead className="font-semibold text-muted-foreground">User</TableHead>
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
                            ? "badge-soft badge-soft-info" 
                            : "badge-soft badge-soft-success"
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
                      {tx.user?.name || "Unknown"}
                    </TableCell>
                    <TableCell className="text-muted-foreground text-sm">{format(new Date(tx.date), "MMM d, yyyy")}</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>

        {/* Mobile List View */}
        <div className="space-y-3 md:hidden">
            {transactions.length === 0 ? (
                 <div className="text-center p-8 border rounded-md text-muted-foreground bg-muted/20">
                     No recent activity.
                 </div>
            ) : (
                transactions.map((tx) => (
                    <Card key={tx.id} className="overflow-hidden bg-card/50">
                        <CardContent className="p-4 flex flex-col gap-3">
                            <div className="flex justify-between items-start">
                                <Badge 
                                    variant="secondary" 
                                    className={
                                        tx.action === "CHECK_OUT" 
                                        ? "badge-soft badge-soft-info" 
                                        : "badge-soft badge-soft-success"
                                    }
                                >
                                    {tx.action.replace("_", " ")}
                                </Badge>
                                <span className="text-xs text-muted-foreground">
                                    {format(new Date(tx.date), "MMM d, yyyy")}
                                </span>
                            </div>
                            
                            <div>
                                <div className="text-xs text-muted-foreground mb-1">Asset</div>
                                <Link href={`/assets/${tx.assetId}`} className="font-medium text-primary hover:underline underline-offset-4 decoration-primary/30">
                                    {tx.asset.code}
                                </Link>
                            </div>

                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                <span>User:</span>
                                <span className="text-foreground font-medium">{tx.user?.name || "Unknown"}</span>
                            </div>
                        </CardContent>
                    </Card>
                ))
            )}
        </div>
      </div>
    );
  }
  
