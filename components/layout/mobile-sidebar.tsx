"use client";

import { Menu } from "lucide-react";
import { Sheet, SheetContent, SheetTrigger, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Sidebar } from "@/components/layout/sidebar";
import { Button } from "@/components/ui/button";
import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";

export function MobileSidebar({ role, userName, userEmail }: { role?: string, userName?: string, userEmail?: string }) {
  const [isMounted, setIsMounted] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  if (!isMounted) {
    return null;
  }

  return (
    <div className="flex md:hidden items-center p-4 border-b bg-background/80 backdrop-blur sticky top-0 z-50">
        <Sheet open={isOpen} onOpenChange={setIsOpen}>
        <SheetTrigger asChild>
            <Button variant="ghost" size="icon" className="md:hidden">
                <Menu className="h-6 w-6" />
            </Button>
        </SheetTrigger>
        <SheetContent side="left" className="p-0 bg-transparent border-none w-72">
             <SheetTitle className="sr-only">Mobile Navigation</SheetTitle>
             <SheetDescription className="sr-only">Navigation menu for mobile devices</SheetDescription>
            <Sidebar className="h-full border-r-0" role={role} userName={userName} userEmail={userEmail} />
        </SheetContent>
        </Sheet>
        <div className="ml-4 font-semibold text-lg">Asset Manager</div>
    </div>
  );
}
