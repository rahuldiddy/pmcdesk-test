import { useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { Sidebar } from './Sidebar'
import { Topbar } from './Topbar'

const routeTitles: Record<string, string> = {
  '/app': 'Dashboard',
  '/app/rentals': 'Rentals',
  '/app/calendar': 'Calendar',
  '/app/leasing': 'Leasing Pipeline',
  '/app/leases': 'Leases',
  '/app/tenants': 'Tenants & Residents',
  '/app/owners': 'Owners',
  '/app/vendors': 'Vendors',
  '/app/accounting': 'Accounting',
  '/app/maintenance': 'Maintenance',
  '/app/tasks': 'Tasks',
  '/app/communications': 'Communications',
  '/app/files': 'Files',
  '/app/reports': 'Reports',
  '/app/analytics': 'Analytics Hub',
  '/app/settings': 'Settings',
}

export function AppShell() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const { pathname } = useLocation()
  const title = routeTitles[pathname] ?? ''

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Topbar
          onMenuClick={() => setSidebarOpen(true)}
          title={title}
        />
        <main className="flex-1 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
