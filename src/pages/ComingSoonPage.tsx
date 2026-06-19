import { useLocation } from 'react-router-dom'
import {
  Building2, CalendarDays, Workflow, FileSignature,
  Users, Briefcase, HardHat, Receipt, Wrench, CheckSquare,
  MessageSquare, FolderOpen, BarChart3, TrendingUp, Settings,
} from 'lucide-react'
import { EmptyState } from '@/components/ui/EmptyState'

const MODULE_MAP: Record<string, { icon: React.ElementType; title: string; description: string; phase: string }> = {
  '/app/rentals': {
    icon: Building2,
    title: 'Rentals',
    description: 'Properties, units, owner assignments, and unit status tracking.',
    phase: 'Phase 2',
  },
  '/app/calendar': {
    icon: CalendarDays,
    title: 'Calendar',
    description: 'Showings, lease expirations, tasks, and maintenance events in one view.',
    phase: 'Phase 7',
  },
  '/app/leasing': {
    icon: Workflow,
    title: 'Leasing Pipeline',
    description: 'Applicant pipeline, showing scheduling, and lease conversion.',
    phase: 'Phase 4',
  },
  '/app/leases': {
    icon: FileSignature,
    title: 'Leases',
    description: 'Active leases, start/end dates, rent terms, and move-in checklists.',
    phase: 'Phase 4',
  },
  '/app/tenants': {
    icon: Users,
    title: 'Tenants & Residents',
    description: 'Tenant CRM, contact history, notes, tags, and lease links.',
    phase: 'Phase 3',
  },
  '/app/owners': {
    icon: Briefcase,
    title: 'Owners',
    description: 'Owner profiles, linked properties, and statement history.',
    phase: 'Phase 3',
  },
  '/app/vendors': {
    icon: HardHat,
    title: 'Vendors',
    description: 'Vendor profiles, trade types, and work order history.',
    phase: 'Phase 3',
  },
  '/app/accounting': {
    icon: Receipt,
    title: 'Accounting Lite',
    description: 'Rent charges, manual payments, expenses, and monthly rent roll.',
    phase: 'Phase 5',
  },
  '/app/maintenance': {
    icon: Wrench,
    title: 'Maintenance',
    description: 'Tenant requests, work orders, vendor assignment, and cost tracking.',
    phase: 'Phase 6',
  },
  '/app/tasks': {
    icon: CheckSquare,
    title: 'Tasks',
    description: 'Internal task board, follow-up reminders, and assignments.',
    phase: 'Phase 7',
  },
  '/app/communications': {
    icon: MessageSquare,
    title: 'Communications',
    description: 'Communication logs per tenant, owner, vendor, and property.',
    phase: 'Phase 7',
  },
  '/app/files': {
    icon: FolderOpen,
    title: 'Files',
    description: 'Documents linked to tenants, properties, leases, and owners.',
    phase: 'Phase 8',
  },
  '/app/reports': {
    icon: BarChart3,
    title: 'Reports',
    description: 'Rent roll, occupancy, maintenance, and expiring leases reports.',
    phase: 'Phase 8',
  },
  '/app/analytics': {
    icon: TrendingUp,
    title: 'Analytics Hub',
    description: 'Portfolio-level charts, revenue trends, and occupancy analytics.',
    phase: 'Phase 8',
  },
  '/app/settings': {
    icon: Settings,
    title: 'Settings',
    description: 'Company profile, user management, roles, and integrations.',
    phase: 'Phase 1+',
  },
}

export default function ComingSoonPage() {
  const { pathname } = useLocation()
  const module = MODULE_MAP[pathname]

  if (!module) {
    return (
      <div className="p-6">
        <EmptyState
          icon={<Settings className="w-8 h-8" />}
          title="Page not found"
          description="This page doesn't exist or you don't have access."
        />
      </div>
    )
  }

  const Icon = module.icon

  return (
    <div className="p-6 h-full flex items-center justify-center">
      <div className="max-w-lg w-full">
        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-5">
            <Icon className="w-9 h-9 text-slate-400" />
          </div>
          <h2 className="text-xl font-bold text-slate-900 mb-2">{module.title}</h2>
          <p className="text-slate-500 text-sm leading-relaxed mb-4">
            {module.description}
          </p>
          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-navy-50 text-navy-700 border border-navy-100">
            Coming in {module.phase}
          </span>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">
            What's included
          </p>
          <div className="space-y-2">
            {getFeatures(pathname).map((feat) => (
              <div key={feat} className="flex items-center gap-2 text-sm text-slate-600">
                <div className="w-1.5 h-1.5 rounded-full bg-navy-400 flex-shrink-0" />
                {feat}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

function getFeatures(path: string): string[] {
  const features: Record<string, string[]> = {
    '/app/rentals': [
      'Property list with portfolio summary',
      'Unit management with status tracking',
      'Owner assignment per property',
      'Rent and deposit amounts per unit',
    ],
    '/app/leasing': [
      'Kanban-style applicant pipeline',
      'Showing scheduling',
      'Application approval/rejection workflow',
      'Conversion to active lease',
    ],
    '/app/leases': [
      'Lease record with start/end dates',
      'Monthly rent and deposit tracking',
      'Linked tenant and unit',
      'Move-in checklist',
    ],
    '/app/tenants': [
      'Full CRM profile per tenant',
      'Contact history log',
      'Notes, tags, and status tracking',
      'Linked lease and unit',
    ],
    '/app/owners': [
      'Owner profile and contact info',
      'Linked properties',
      'Statement history preview',
      'Notes',
    ],
    '/app/vendors': [
      'Vendor company and contact info',
      'Trade type categorization',
      'Linked work orders',
      'Performance notes',
    ],
    '/app/accounting': [
      'Rent charges (auto + manual)',
      'Manual payment entry',
      'Payment status tracking',
      'Monthly rent roll table',
    ],
    '/app/maintenance': [
      'Tenant maintenance request form',
      'Manager work order view',
      'Priority and status workflow',
      'Vendor assignment and cost tracking',
    ],
    '/app/tasks': [
      'Internal task board',
      'Due date and assignee tracking',
      'Linked to tenant, property, or lease',
      'Follow-up reminders',
    ],
    '/app/communications': [
      'Log calls, emails, notes, visits',
      'Linked to any entity',
      'Chronological history',
      'Message template placeholders',
    ],
    '/app/files': [
      'File upload linked to any entity',
      'Document type tagging',
      'Download and preview',
      'Supabase Storage backend',
    ],
    '/app/reports': [
      'Rent Roll report',
      'Occupancy report',
      'Maintenance summary report',
      'Expiring leases report',
    ],
    '/app/analytics': [
      'Portfolio revenue trend chart',
      'Occupancy trend over time',
      'Maintenance cost analysis',
      'Rent collection rate',
    ],
    '/app/settings': [
      'Company profile management',
      'User invite and role assignment',
      'Integration placeholders',
      'Notification preferences',
    ],
    '/app/calendar': [
      'Unified calendar view',
      'Showings, tasks, lease events',
      'Month / week / list views',
      'Filter by category',
    ],
  }
  return features[path] ?? ['Full feature set coming soon']
}
