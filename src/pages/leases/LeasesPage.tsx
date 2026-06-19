import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, FileText, AlertTriangle, Clock } from 'lucide-react'
import { useLeasingStore } from '@/store/leasingStore'
import { usePropertyStore } from '@/store/propertyStore'
import { usePeopleStore } from '@/store/peopleStore'
import { Button } from '@/components/ui/Button'
import { LeaseModal } from '@/components/leasing/LeaseModal'
import { formatDate, formatCurrency, cn } from '@/lib/utils'
import type { LeaseStatus } from '@/types'

const STATUS_BADGE: Record<LeaseStatus, string> = {
  active: 'bg-green-100 text-green-700',
  upcoming: 'bg-blue-100 text-blue-700',
  expired: 'bg-slate-100 text-slate-600',
  terminated: 'bg-red-100 text-red-700',
}

const STATUS_LABEL: Record<LeaseStatus, string> = {
  active: 'Active',
  upcoming: 'Upcoming',
  expired: 'Expired',
  terminated: 'Terminated',
}

const FILTER_TABS: Array<{ key: LeaseStatus | 'all'; label: string }> = [
  { key: 'all', label: 'All' },
  { key: 'active', label: 'Active' },
  { key: 'upcoming', label: 'Upcoming' },
  { key: 'expired', label: 'Expired' },
  { key: 'terminated', label: 'Terminated' },
]

function daysUntil(dateStr: string) {
  const diff = new Date(dateStr).getTime() - Date.now()
  return Math.ceil(diff / (1000 * 60 * 60 * 24))
}

export default function LeasesPage() {
  const navigate = useNavigate()
  const { leases, getExpiringLeases, ensureSeeded } = useLeasingStore()
  const { properties, units, ensureSeeded: seedProps } = usePropertyStore()
  const { tenants, ensureSeeded: seedPeople } = usePeopleStore()
  const [statusFilter, setStatusFilter] = useState<LeaseStatus | 'all'>('all')
  const [addOpen, setAddOpen] = useState(false)

  useEffect(() => {
    ensureSeeded()
    seedProps()
    seedPeople()
  }, [ensureSeeded, seedProps, seedPeople])

  const filtered = leases.filter(
    (l) => statusFilter === 'all' || l.status === statusFilter
  )

  const expiringIn60 = getExpiringLeases(60)
  const expiringIn30 = getExpiringLeases(30)

  const counts = {
    all: leases.length,
    active: leases.filter((l) => l.status === 'active').length,
    upcoming: leases.filter((l) => l.status === 'upcoming').length,
    expired: leases.filter((l) => l.status === 'expired').length,
    terminated: leases.filter((l) => l.status === 'terminated').length,
  }

  function getTenantName(tenantId: string) {
    const t = tenants.find((t) => t.id === tenantId)
    return t ? `${t.first_name} ${t.last_name}` : 'Unknown Tenant'
  }

  function getPropertyUnit(lease: typeof leases[0]) {
    const unit = units.find((u) => u.id === lease.unit_id)
    const prop = properties.find((p) => p.id === lease.property_id)
    if (!unit || !prop) return '—'
    return `${prop.name} · ${unit.unit_number}`
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Leases</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            {counts.active} active · {expiringIn60.length} expiring within 60 days
          </p>
        </div>
        <Button onClick={() => setAddOpen(true)}>
          <Plus className="h-4 w-4" />
          Create Lease
        </Button>
      </div>

      {/* Expiring soon banner */}
      {expiringIn60.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-6 flex items-start gap-3">
          <AlertTriangle className="h-5 w-5 text-amber-500 shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-amber-800">
              {expiringIn60.length} lease{expiringIn60.length > 1 ? 's' : ''} expiring within 60 days
            </p>
            <div className="flex flex-wrap gap-2 mt-1">
              {expiringIn60.map((l) => {
                const days = daysUntil(l.end_date)
                return (
                  <button
                    key={l.id}
                    onClick={() => navigate(`/app/leases/${l.id}`)}
                    className="text-xs text-amber-700 hover:text-amber-900 hover:underline"
                  >
                    {getTenantName(l.tenant_id)} ({days}d)
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        {[
          { label: 'Total Leases', value: counts.all, icon: <FileText className="h-5 w-5" />, color: 'text-navy-700' },
          { label: 'Active', value: counts.active, icon: <FileText className="h-5 w-5" />, color: 'text-green-600' },
          { label: 'Expiring (30d)', value: expiringIn30.length, icon: <AlertTriangle className="h-5 w-5" />, color: 'text-amber-500' },
          { label: 'Expiring (60d)', value: expiringIn60.length, icon: <Clock className="h-5 w-5" />, color: 'text-orange-500' },
        ].map((stat) => (
          <div
            key={stat.label}
            className="bg-white border border-slate-200 rounded-xl p-4 flex items-center gap-3"
          >
            <div className={`${stat.color} opacity-70`}>{stat.icon}</div>
            <div>
              <div className={`text-2xl font-bold ${stat.color}`}>{stat.value}</div>
              <div className="text-xs text-slate-500">{stat.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Table */}
      <div className="bg-white border border-slate-200 rounded-xl">
        {/* Filter tabs */}
        <div className="flex gap-1 px-4 py-3 border-b border-slate-100">
          {FILTER_TABS.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setStatusFilter(tab.key)}
              className={cn(
                'px-3 py-1.5 text-sm rounded-lg font-medium transition-colors',
                statusFilter === tab.key
                  ? 'bg-navy-800 text-white'
                  : 'text-slate-600 hover:bg-slate-100'
              )}
            >
              {tab.label}
              <span className="ml-1.5 text-xs opacity-70">{counts[tab.key]}</span>
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <div className="text-center py-16 text-slate-400">
            <FileText className="h-10 w-10 mx-auto mb-3 opacity-30" />
            <p className="font-medium">No leases found</p>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider border-b border-slate-100">
                <th className="px-4 py-3">Tenant</th>
                <th className="px-4 py-3">Unit</th>
                <th className="px-4 py-3">Start</th>
                <th className="px-4 py-3">End / Expires</th>
                <th className="px-4 py-3">Monthly Rent</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((lease) => {
                const days = daysUntil(lease.end_date)
                const isExpiringSoon = lease.status === 'active' && days <= 60 && days >= 0
                return (
                  <tr
                    key={lease.id}
                    onClick={() => navigate(`/app/leases/${lease.id}`)}
                    className="border-b border-slate-50 hover:bg-slate-50 cursor-pointer transition-colors"
                  >
                    <td className="px-4 py-3 font-medium text-slate-800">
                      {getTenantName(lease.tenant_id)}
                    </td>
                    <td className="px-4 py-3 text-slate-600">{getPropertyUnit(lease)}</td>
                    <td className="px-4 py-3 text-slate-500">{formatDate(lease.start_date)}</td>
                    <td className="px-4 py-3">
                      <div className={isExpiringSoon ? 'text-amber-600 font-medium' : 'text-slate-500'}>
                        {formatDate(lease.end_date)}
                        {isExpiringSoon && (
                          <span className="ml-1.5 text-xs">({days}d)</span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-slate-700 font-medium">
                      {formatCurrency(lease.monthly_rent)}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={cn(
                          'inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium',
                          STATUS_BADGE[lease.status]
                        )}
                      >
                        {STATUS_LABEL[lease.status]}
                      </span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </div>

      <LeaseModal open={addOpen} onClose={() => setAddOpen(false)} />
    </div>
  )
}
