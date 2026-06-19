import { Routes, Route, Navigate } from 'react-router-dom'
import { ProtectedRoute } from './ProtectedRoute'
import { PortalRoute } from './PortalRoute'
import { AppShell } from '@/components/layout/AppShell'
import { PortalShell } from '@/components/layout/PortalShell'
import LoginPage from '@/pages/auth/LoginPage'
import TenantPortalPage from '@/pages/portal/TenantPortalPage'
import OwnerPortalPage from '@/pages/portal/OwnerPortalPage'
import VendorPortalPage from '@/pages/portal/VendorPortalPage'
import DashboardPage from '@/pages/dashboard/DashboardPage'
import PropertiesPage from '@/pages/rentals/PropertiesPage'
import PropertyDetailPage from '@/pages/rentals/PropertyDetailPage'
import TenantsPage from '@/pages/tenants/TenantsPage'
import TenantDetailPage from '@/pages/tenants/TenantDetailPage'
import OwnersPage from '@/pages/owners/OwnersPage'
import OwnerDetailPage from '@/pages/owners/OwnerDetailPage'
import VendorsPage from '@/pages/vendors/VendorsPage'
import VendorDetailPage from '@/pages/vendors/VendorDetailPage'
import AccountingPage from '@/pages/accounting/AccountingPage'
import PipelinePage from '@/pages/leasing/PipelinePage'
import ApplicationDetailPage from '@/pages/leasing/ApplicationDetailPage'
import LeasesPage from '@/pages/leases/LeasesPage'
import LeaseDetailPage from '@/pages/leases/LeaseDetailPage'
import MaintenancePage from '@/pages/maintenance/MaintenancePage'
import WorkOrderDetailPage from '@/pages/maintenance/WorkOrderDetailPage'
import TasksPage from '@/pages/tasks/TasksPage'
import CommunicationsPage from '@/pages/communications/CommunicationsPage'
import FilesPage from '@/pages/files/FilesPage'
import ReportsPage from '@/pages/reports/ReportsPage'
import AnalyticsPage from '@/pages/analytics/AnalyticsPage'
import ComingSoonPage from '@/pages/ComingSoonPage'

const COMING_SOON_ROUTES = [
  '/app/calendar',
  '/app/settings',
]

export function AppRoutes() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/" element={<Navigate to="/login" replace />} />

      {/* Protected */}
      <Route element={<ProtectedRoute />}>
        <Route element={<AppShell />}>
          <Route path="/app" element={<DashboardPage />} />

          {/* Phase 2 — Rentals */}
          <Route path="/app/rentals" element={<PropertiesPage />} />
          <Route path="/app/rentals/:propertyId" element={<PropertyDetailPage />} />

          {/* Phase 8 — Files + Reports + Analytics */}
          <Route path="/app/files" element={<FilesPage />} />
          <Route path="/app/reports" element={<ReportsPage />} />
          <Route path="/app/analytics" element={<AnalyticsPage />} />

          {/* Phase 7 — Tasks + Communications */}
          <Route path="/app/tasks" element={<TasksPage />} />
          <Route path="/app/communications" element={<CommunicationsPage />} />

          {/* Phase 6 — Maintenance */}
          <Route path="/app/maintenance" element={<MaintenancePage />} />
          <Route path="/app/maintenance/:workOrderId" element={<WorkOrderDetailPage />} />

          {/* Phase 5 — Accounting */}
          <Route path="/app/accounting" element={<AccountingPage />} />

          {/* Phase 4 — Leasing */}
          <Route path="/app/leasing" element={<PipelinePage />} />
          <Route path="/app/leasing/:applicantId" element={<ApplicationDetailPage />} />
          <Route path="/app/leases" element={<LeasesPage />} />
          <Route path="/app/leases/:leaseId" element={<LeaseDetailPage />} />

          {/* Phase 3 — People CRM */}
          <Route path="/app/tenants" element={<TenantsPage />} />
          <Route path="/app/tenants/:tenantId" element={<TenantDetailPage />} />
          <Route path="/app/owners" element={<OwnersPage />} />
          <Route path="/app/owners/:ownerId" element={<OwnerDetailPage />} />
          <Route path="/app/vendors" element={<VendorsPage />} />
          <Route path="/app/vendors/:vendorId" element={<VendorDetailPage />} />

          {/* Coming soon placeholders */}
          {COMING_SOON_ROUTES.map((path) => (
            <Route key={path} path={path} element={<ComingSoonPage />} />
          ))}
        </Route>
      </Route>

      {/* Portal routes */}
      <Route element={<PortalRoute />}>
        <Route element={<PortalShell />}>
          <Route path="/portal/tenant" element={<TenantPortalPage />} />
          <Route path="/portal/owner" element={<OwnerPortalPage />} />
          <Route path="/portal/vendor" element={<VendorPortalPage />} />
        </Route>
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  )
}
