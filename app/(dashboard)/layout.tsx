export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      {/* Sidebar Placeholder */}
      <aside className="w-full md:w-64 bg-slate-100 p-6 hidden md:block border-r">
        <h1 className="text-xl font-bold mb-6">Asset Manager</h1>
        <nav className="space-y-2">
          <a href="/dashboard" className="block p-2 hover:bg-slate-200 rounded">
            Dashboard
          </a>
          <a
            href="/assets"
            className="block p-2 hover:bg-slate-200 rounded"
          >
            Assets
          </a>
          <div className="pt-4 pb-2 text-sm font-semibold text-slate-500">
             Settings
          </div>
          <a
            href="/settings/asset-types"
            className="block p-2 bg-slate-200 rounded font-medium"
          >
            Asset Types
          </a>
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-6">
        {children}
      </main>
    </div>
  );
}
