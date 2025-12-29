import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { Sidebar } from "@/components/layout/sidebar";
import { MobileSidebar } from "@/components/layout/mobile-sidebar";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);

  return (
    <div className="flex h-screen overflow-hidden bg-gray-100 dark:bg-gray-900">
      {/* Sidebar for Desktop */}
      <Sidebar 
        role={session?.user?.role} 
        className="hidden md:flex flex-shrink-0" 
        userName={session?.user?.name || ''}
        userEmail={session?.user?.email || ''}
      />

      <div className="flex flex-col flex-1 w-0 overflow-hidden">
        {/* Mobile Header / Sidebar */}
        <MobileSidebar 
          role={session?.user?.role} 
          userName={session?.user?.name || ''}
          userEmail={session?.user?.email || ''}
        />

        <main className="flex-1 relative overflow-y-auto focus:outline-none">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 py-6">
             {children}
          </div>
        </main>
      </div>
    </div>
  );
}
