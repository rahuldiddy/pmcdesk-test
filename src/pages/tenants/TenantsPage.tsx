import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, Plus, Users, UserCheck, UserX, Clock } from 'lucide-react'
import { usePeopleStore } from '@/store/peopleStore'
import { usePropertyStore } from '@/store/propertyStore'
import { Avatar } from '@/components/ui/Avatar'
import { Button } from '@/components/ui/Button'
import { TenantModal } from '@/components/people/TenantModal'
import { cn } from '@/lib/utils'
import type { TenantStatus } from '@/types'

const STATUS_BADGE: Record<TenantStatus, string> = {
  active: 'bg-green-100 text-green-700',
  past: 'bg-slate-100 text-slate-600',
  applicant: 'bg-blue-100 text-blue-700',
  eviction: 'bg-red-100 text-red-700',
}

const STATUS_LABEL: Record<TenantStatus, string> = {
  active: 'Active',
  past: 'Past',
  applicant: 'Applicant',
  eviction: 'Eviction',
}

const FILTER_TABS: Array<{ key: TenantStatus | 'all'; label: string; icon?: React.ReactNode }> = [
  { key: 'all', label: 'All' },
  { key: 'active', label: 'Active' },
  { key: 'applicant', label: 'Applicants' },
  { key: 'past', label: 'Past' },
  { key: 'eviction', label: 'Eviction' },
]

export default function TenantsPage() {
  const navigate = useNavigate()
  const { tenants, ensureSeeded } = usePeopleStore()
  const { properties, units, ensureSeeded: seedProps } = usePropertyStore()
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<TenantStatus | 'all'>('all')
  const [addOpen, setAddOpen] = useState(false)

  useEffect(() => {
    ensureSeeded()
    seedProps()
  }, [ensureSeeded, seedProps])

  const filtered = tenants.filter((t) => {
    const q = search.toLowerCase()
    const matchSearch =
      !q ||
      `${t.first_name} ${t.last_name}`.toLowerCase().includes(q) ||
      t.email.toLowerCase().includes(q) ||
      (t.phone ?? '').includes(q)
    const matchStatus = statusFilter === 'all' || t.status === statusFilter
    return matchSearch && matchStatus
  })

  const counts = {
    all: tenants.length,
    active: tenants.filter((t) => t.status === 'active').length,
    applicant: tenants.filter((t) => t.status === 'applicant').length,
    past: tenants.filter((t) => t.status === 'past').length,
    eviction: tenants.filter((t) => t.status === 'eviction').length,
  }

  function getUnitLabel(t: typeof tenants[0]) {
    if (!t.unit_id) return null
    const unit = units.find((u) => u.id === t.unit_id)
    const property = t.property_id ? properties.find((p) => p.id === t.property_id) : null
    if (!unit) return null
    return property ? `${property.name} · ${unit.unit_number}` : unit.unit_number
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Tenants</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            {counts.active} active · {counts.applicant} applicants · {counts.past} past
          </p>
        </div>
        <Button onClick={() => setAddOpen(true)}>
          <Plus className="h-4 w-4" />
          Add Tenant
        </Button>
      </div>

      {/* Stats chips */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        {[
          { label: 'Total Tenants', value: counts.all, icon: <Users className="h-5 w-5" />, color: 'text-navy-700' },
          { label: 'Active', value: counts.active, icon: <UserCheck className="h-5 w-5" />, color: 'text-green-600' },
          { label: 'Applicants', value: counts.applicant, icon: <Clock className="h-5 w-5" />, color: 'text-blue-600' },
          { label: 'Past', value: counts.past, icon: <UserX className="h-5 w-5" />, color: 'text-slate-500' },
        ].map((stat) => (
          <div key={stat.label} className="bg-white border border-slate-200 rounded-xl p-4 flex items-center gap-3">
            <div className={`${stat.color} opacity-70`}>{stat.icon}</div>
            <div>
              <div className={`text-2xl font-bold ${stat.color}`}>{stat.value}</div>
              <div className="text-xs text-slate-500">{stat.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Search + filter */}
      <div className="bg-white border border-slate-200 rounded-xl">
        <div className="flex items-center gap-4 px-4 py-3 border-b border-slate-100">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, email, or phone..."
              className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-navy-500"
            />
          </div>
          <div className="flex gap-1">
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
        </div>

        {/* Table */}
        {filtered.length === 0 ? (
          <div className="text-center py-16 text-slate-400">
            <Users className="h-10 w-10 mx-auto mb-3 opacity-30" />
            <p className="font-medium">No tenants found</p>
            <p className="text-sm mt-1">Try adjusting your search or filters</p>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider border-b border-slate-100">
                <th className="px-4 py-3">Tenant</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Unit</th>
                <th className="px-4 py-3">Contact</th>
                <th className="px-4 py-3">Tags</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((tenant) => {
                const unitLabel = getUnitLabel(tenant)
                return (
                  <tr
                    key={tenant.id}
                    onClick={() => navigate(`/app/tenants/${tenant.id}`)}
                    className="border-b border-slate-50 hover:bg-slate-50 cursor-pointer transition-colors"
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <Avatar
                          name={`${tenant.first_name} ${tenant.last_name}`}
                          size="sm"
                        />
                        <div>
                          <div className="font-medium text-slate-900">
                            {tenant.first_name} {tenant.last_name}
                          </div>
                          <div className="text-xs text-slate-400">{tenant.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={cn(
                          'inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium',
                          STATUS_BADGE[tenant.status]
                        )}
                      >
                        {STATUS_LABEL[tenant.status]}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {unitLabel ?? <span className="text-slate-300">—</span>}
                    </td>
                    <td className="px-4 py-3 text-slate-500">
                      {tenant.phone ?? <span className="text-slate-300">—</span>}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1">
                        {(tenant.tags ?? []).map((tag) => (
                          <span
                            key={tag}
                            className="px-1.5 py-0.5 bg-slate-100 text-slate-500 rounded text-xs"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </div>

      <TenantModal open={addOpen} onClose={() => setAddOpen(false)} />
    </div>
  )
}
