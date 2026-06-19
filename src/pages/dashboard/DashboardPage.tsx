import {
  Building2,
  TrendingUp,
  Wrench,
  DollarSign,
  AlertTriangle,
  CheckSquare,
  ArrowRight,
  Plus,
  FileText,
  Users,
} from 'lucide-react'
import { KpiCard, Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { useAuth } from '@/hooks/useAuth'
import { useRole } from '@/hooks/useRole'
import { formatCurrency } from '@/lib/utils'

const STAFF_KPIS = [
  {
    title: 'Total Units',
    value: '48',
    subtitle: 'Across 6 properties',
    icon: <Building2 className="w-5 h-5" />,
    color: 'navy' as const,
    trend: { value: 4, label: 'since last month' },
  },
  {
    title: 'Occupancy Rate',
    value: '89%',
    subtitle: '43 of 48 units occupied',
    icon: <TrendingUp className="w-5 h-5" />,
    color: 'emerald' as const,
    trend: { value: 2, label: 'vs last month' },
  },
  {
    title: 'Open Maintenance',
    value: '7',
    subtitle: '2 marked high priority',
    icon: <Wrench className="w-5 h-5" />,
    color: 'amber' as const,
  },
  {
    title: 'Rent Collected (MTD)',
    value: formatCurrency(32400),
    subtitle: '91% of expected',
    icon: <DollarSign className="w-5 h-5" />,
    color: 'blue' as const,
    trend: { value: 5, label: 'vs last month' },
  },
  {
    title: 'Expiring Leases (30d)',
    value: '3',
    subtitle: 'Action recommended',
    icon: <AlertTriangle className="w-5 h-5" />,
    color: 'red' as const,
  },
  {
    title: 'Open Tasks',
    value: '12',
    subtitle: '4 due today',
    icon: <CheckSquare className="w-5 h-5" />,
    color: 'purple' as const,
  },
]

const OWNER_KPIS = [
  {
    title: 'Your Properties',
    value: '3',
    subtitle: 'Under management',
    icon: <Building2 className="w-5 h-5" />,
    color: 'navy' as const,
  },
  {
    title: 'Occupancy',
    value: '87%',
    subtitle: '13 of 15 units occupied',
    icon: <TrendingUp className="w-5 h-5" />,
    color: 'emerald' as const,
  },
  {
    title: 'Rent This Month',
    value: formatCurrency(12800),
    subtitle: 'Of $14,700 expected',
    icon: <DollarSign className="w-5 h-5" />,
    color: 'blue' as const,
  },
]

const TENANT_KPIS = [
  {
    title: 'Lease Status',
    value: 'Active',
    subtitle: 'Expires Dec 31, 2025',
    icon: <FileText className="w-5 h-5" />,
    color: 'emerald' as const,
  },
  {
    title: 'Current Balance',
    value: '$0',
    subtitle: 'No outstanding charges',
    icon: <DollarSign className="w-5 h-5" />,
    color: 'navy' as const,
  },
  {
    title: 'Open Requests',
    value: '1',
    subtitle: 'In progress',
    icon: <Wrench className="w-5 h-5" />,
    color: 'amber' as const,
  },
]

const RECENT_ACTIVITY = [
  { text: 'Unit 2B rent payment received', time: '2 hours ago', type: 'payment' },
  { text: 'Maintenance request #47 assigned to vendor', time: '4 hours ago', type: 'maintenance' },
  { text: 'New lease signed — Unit 4A', time: 'Yesterday', type: 'lease' },
  { text: 'Owner statement generated for March', time: '2 days ago', type: 'report' },
  { text: 'Tenant Jordan Blake — move-in checklist completed', time: '3 days ago', type: 'tenant' },
]

const QUICK_ACTIONS = [
  { label: 'Add Property', icon: Building2, href: '/app/rentals' },
  { label: 'New Lease', icon: FileText, href: '/app/leases' },
  { label: 'Add Tenant', icon: Users, href: '/app/tenants' },
  { label: 'New Work Order', icon: Wrench, href: '/app/maintenance' },
]

const activityColors: Record<string, string> = {
  payment: 'bg-emerald-500',
  maintenance: 'bg-amber-500',
  lease: 'bg-blue-500',
  report: 'bg-purple-500',
  tenant: 'bg-teal-500',
}

export default function DashboardPage() {
  const { user } = useAuth()
  const { isStaff, isAdmin } = useRole()

  const kpis = user?.role === 'owner'
    ? OWNER_KPIS
    : user?.role === 'tenant'
    ? TENANT_KPIS
    : STAFF_KPIS

  const greeting = () => {
    const hour = new Date().getHours()
    if (hour < 12) return 'Good morning'
    if (hour < 17) return 'Good afternoon'
    return 'Good evening'
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-6 flex items-start justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900">
            {greeting()}, {user?.full_name.split(' ')[0]}
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            {new Date().toLocaleDateString('en-US', {
              weekday: 'long',
              month: 'long',
              day: 'numeric',
              year: 'numeric',
            })}
          </p>
        </div>
        {isStaff && (
          <div className="flex gap-2">
            <Button variant="outline" size="sm">
              Export
            </Button>
            <Button size="sm">
              <Plus className="w-3.5 h-3.5" />
              Quick Add
            </Button>
          </div>
        )}
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
        {kpis.map((kpi) => (
          <KpiCard key={kpi.title} {...kpi} />
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Activity */}
        {isStaff && (
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>Recent Activity</CardTitle>
                <button className="text-xs text-navy-600 hover:text-navy-800 font-medium flex items-center gap-1">
                  View all <ArrowRight className="w-3 h-3" />
                </button>
              </CardHeader>
              <CardContent className="divide-y divide-slate-50 p-0">
                {RECENT_ACTIVITY.map((item, i) => (
                  <div key={i} className="flex items-start gap-3 px-5 py-3.5">
                    <div
                      className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${activityColors[item.type]}`}
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-slate-700">{item.text}</p>
                      <p className="text-xs text-slate-400 mt-0.5">{item.time}</p>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        )}

        {/* Right column */}
        <div className="space-y-6">
          {/* Quick Actions */}
          {isStaff && (
            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="p-3 grid grid-cols-2 gap-2">
                {QUICK_ACTIONS.map(({ label, icon: Icon }) => (
                  <button
                    key={label}
                    className="flex flex-col items-center gap-2 p-3 rounded-lg border border-slate-200 hover:border-navy-300 hover:bg-navy-50 transition-colors"
                  >
                    <div className="w-8 h-8 bg-navy-50 rounded-lg flex items-center justify-center">
                      <Icon className="w-4 h-4 text-navy-700" />
                    </div>
                    <span className="text-xs font-medium text-slate-600 text-center leading-tight">
                      {label}
                    </span>
                  </button>
                ))}
              </CardContent>
            </Card>
          )}

          {/* Module Status */}
          <Card>
            <CardHeader>
              <CardTitle>Build Progress</CardTitle>
            </CardHeader>
            <CardContent className="p-3">
              {[
                { label: 'Auth + Layout', status: 'live', phase: 'Phase 1' },
                { label: 'Rentals', status: 'next', phase: 'Phase 2' },
                { label: 'People / TRM', status: 'soon', phase: 'Phase 3' },
                { label: 'Leasing', status: 'soon', phase: 'Phase 4' },
                { label: 'Accounting Lite', status: 'soon', phase: 'Phase 5' },
                { label: 'Maintenance', status: 'soon', phase: 'Phase 6' },
                { label: 'Portals', status: 'soon', phase: 'Phase 9' },
              ].map(({ label, status, phase }) => (
                <div key={label} className="flex items-center justify-between py-1.5 px-2 rounded hover:bg-slate-50">
                  <span className="text-xs text-slate-600">{label}</span>
                  <Badge
                    variant={
                      status === 'live' ? 'success' : status === 'next' ? 'info' : 'neutral'
                    }
                  >
                    {status === 'live' ? '✓ Live' : phase}
                  </Badge>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Tenant / Owner specific content */}
        {user?.role === 'tenant' && (
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>Your Lease Summary</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-slate-400 text-xs uppercase tracking-wide mb-1">Property</p>
                    <p className="font-medium text-slate-800">Maple Heights</p>
                  </div>
                  <div>
                    <p className="text-slate-400 text-xs uppercase tracking-wide mb-1">Unit</p>
                    <p className="font-medium text-slate-800">Unit 3B</p>
                  </div>
                  <div>
                    <p className="text-slate-400 text-xs uppercase tracking-wide mb-1">Monthly Rent</p>
                    <p className="font-medium text-slate-800">{formatCurrency(1850)}</p>
                  </div>
                  <div>
                    <p className="text-slate-400 text-xs uppercase tracking-wide mb-1">Lease Expires</p>
                    <p className="font-medium text-slate-800">Dec 31, 2025</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {!isAdmin && user?.role === 'maintenance' && (
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>My Work Orders</CardTitle>
                <Badge variant="warning">3 assigned</Badge>
              </CardHeader>
              <CardContent className="p-0">
                {[
                  { unit: 'Unit 2A', issue: 'HVAC not cooling', priority: 'high', status: 'in_progress' },
                  { unit: 'Unit 5C', issue: 'Leaking faucet', priority: 'medium', status: 'new' },
                  { unit: 'Unit 1B', issue: 'Door lock replacement', priority: 'low', status: 'new' },
                ].map((wo, i) => (
                  <div key={i} className="flex items-center gap-3 px-5 py-3 border-b border-slate-50 last:border-0">
                    <div className={`w-2 h-2 rounded-full flex-shrink-0 ${wo.priority === 'high' ? 'bg-red-500' : wo.priority === 'medium' ? 'bg-amber-500' : 'bg-slate-400'}`} />
                    <div className="flex-1">
                      <p className="text-sm font-medium text-slate-800">{wo.issue}</p>
                      <p className="text-xs text-slate-400">{wo.unit}</p>
                    </div>
                    <Badge variant={wo.status === 'in_progress' ? 'info' : 'neutral'}>
                      {wo.status === 'in_progress' ? 'In Progress' : 'New'}
                    </Badge>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  )
}
