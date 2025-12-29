import { Sidebar } from "@/components/layout/sidebar";
import { MobileSidebar } from "@/components/layout/mobile-sidebar";

import { auth } from "@/auth";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  const role = session?.user?.role;
  const userName = session?.user?.name;
  const userEmail = session?.user?.email;

  return (
    <div className="flex h-full min-h-screen">
      <div className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 z-[80]">
        <Sidebar role={role} userName={userName || undefined} userEmail={userEmail || undefined} />
      </div>
      <div className="flex flex-col flex-1 md:pl-64">
        <MobileSidebar role={role} userName={userName || undefined} userEmail={userEmail || undefined} />
        <main className="flex-1 p-6 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
