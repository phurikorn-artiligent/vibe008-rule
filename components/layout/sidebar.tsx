"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { LayoutDashboard, Package, Settings, ArrowUpRight, ArrowDownLeft, LogOut } from "lucide-react";
import GradientText from "@/components/ui/gradient-text";
import { logout } from "@/actions/auth";
import { Button } from "@/components/ui/button";

const routes = [
  {
    label: "Dashboard",
    icon: LayoutDashboard,
    href: "/",
    color: "text-sky-500",
  },
  {
    label: "Assets",
    icon: Package,
    href: "/assets",
    color: "text-violet-500",
  },
  {
    label: "My Assets",
    icon: Package, // Or another icon like User or Briefcase
    href: "/my-assets",
    color: "text-emerald-500", // Distinct color
  },
  {
    label: "Settings",
    icon: Settings,
    href: "/settings/asset-types",
    color: "text-pink-700",
  },
];

const operationsRoutes = [
  {
    label: "Check Out",
    icon: ArrowUpRight,
    href: "/operations/check-out",
    color: "text-orange-500",
  },
  {
    label: "Check In",
    icon: ArrowDownLeft,
    href: "/operations/check-in",
    color: "text-green-500",
  },
];

export function Sidebar({ className, role, userName, userEmail }: { className?: string, role?: string, userName?: string, userEmail?: string }) {
  const pathname = usePathname();

  const filteredRoutes = routes.filter(route => {
    // Admin sees everything
    if (role === 'ADMIN') return true;
    
    // Employee restrictions (Story 4.4 AC-1: Menu limited to My Assets, Asset List)
    if (route.label === "Settings") return false;
    if (route.label === "Dashboard") return false; // Hide Dashboard from Employee
    
    return true;
  });

  const showOperations = role === 'ADMIN';

  const handleLogout = async () => {
    await logout();
  };

  return (
    <div className={cn("space-y-4 py-4 flex flex-col h-full bg-slate-100/50 dark:bg-[#111827]/50 border-r border-slate-200 dark:border-slate-800 backdrop-blur-xl", className)}>
      <div className="px-3 py-2 flex-1">
        <Link href="/" className="flex items-center pl-3 mb-14">
          <div className="relative w-8 h-8 mr-4">
             <div className="absolute inset-0 bg-gradient-to-tr from-blue-600 to-purple-600 rounded-lg opacity-100 flex items-center justify-center text-white font-bold text-lg">
                F
             </div>
          </div>
          <h1 className="text-xl font-bold">
            Asset Manager
          </h1>
        </Link>
        <div className="space-y-1">
          {filteredRoutes.map((route) => (
            <Link
              key={route.href}
              href={route.href}
              className={cn(
                "text-sm group flex p-3 w-full justify-start font-medium cursor-pointer hover:text-primary hover:bg-primary/10 rounded-lg transition duration-200",
                pathname === route.href ? "text-primary bg-primary/10" : "text-muted-foreground"
              )}
            >
              <div className="flex items-center flex-1">
                <route.icon className={cn("h-5 w-5 mr-3", route.color)} />
                {route.label}
              </div>
            </Link>
          ))}
        </div>
        
        {showOperations && (
            <>
                <div className="mt-6 mb-2 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Operations
                </div>
                <div className="space-y-1">
                    {operationsRoutes.map((route) => (
                    <Link
                        key={route.href}
                        href={route.href}
                        className={cn(
                        "text-sm group flex p-3 w-full justify-start font-medium cursor-pointer hover:text-primary hover:bg-primary/10 rounded-lg transition duration-200",
                        pathname === route.href ? "text-primary bg-primary/10" : "text-muted-foreground"
                        )}
                    >
                        <div className="flex items-center flex-1">
                        <route.icon className={cn("h-5 w-5 mr-3", route.color)} />
                        {route.label}
                        </div>
                    </Link>
                    ))}
                </div>
            </>
        )}
      </div>
      <div className="px-3 py-2 space-y-2">
         {/* User Info */}
         {(userName || userEmail) && (
           <div className="p-3 bg-slate-200/50 dark:bg-slate-800/50 rounded-lg">
             <div className="text-xs font-medium text-muted-foreground mb-1">Signed in as</div>
             <div className="text-sm font-semibold truncate">{userName || userEmail}</div>
             {role && <div className="text-xs text-muted-foreground mt-1">{role}</div>}
           </div>
         )}
         
         {/* Logout Button */}
         <Button 
           variant="outline" 
           className="w-full justify-start" 
           onClick={handleLogout}
         >
           <LogOut className="h-4 w-4 mr-2" />
           Logout
         </Button>
         
         {/* Version Info */}
         <div className="p-3 bg-slate-200/50 dark:bg-slate-800/50 rounded-lg text-xs text-center text-muted-foreground">
            v0.1.0 • Pro Max
         </div>
      </div>
    </div>
  );
}
