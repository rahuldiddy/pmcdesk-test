import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, Wrench, AlertTriangle, Clock, CheckCircle2, Trash2 } from 'lucide-react'
import { useMaintenanceStore } from '@/store/maintenanceStore'
import { usePropertyStore } from '@/store/propertyStore'
import { usePeopleStore } from '@/store/peopleStore'
import { WorkOrderModal } from '@/components/maintenance/WorkOrderModal'
import { Button } from '@/components/ui/Button'
import { cn } from '@/lib/utils'
import type { MaintenancePriority, MaintenanceStatus, MaintenanceCategory } from '@/types'

const PRIORITY_BADGE: Record<MaintenancePriority, string> = {
  emergency: 'bg-red-100 text-red-700 border border-red-200',
  high: 'bg-orange-100 text-orange-700 border border-orange-200',
  medium: 'bg-amber-100 text-amber-700 border border-amber-200',
  low: 'bg-slate-100 text-slate-600 border border-slate-200',
}

const STATUS_BADGE: Record<MaintenanceStatus, string> = {
  new: 'bg-slate-100 text-slate-600 border border-slate-200',
  assigned: 'bg-blue-100 text-blue-700 border border-blue-200',
  in_progress: 'bg-indigo-100 text-indigo-700 border border-indigo-200',
  waiting: 'bg-amber-100 text-amber-700 border border-amber-200',
  completed: 'bg-green-100 text-green-700 border border-green-200',
  cancelled: 'bg-red-100 text-red-500 border border-red-200',
}

const STATUS_LABEL: Record<MaintenanceStatus, string> = {
  new: 'New',
  assigned: 'Assigned',
  in_progress: 'In Progress',
  waiting: 'Waiting',
  completed: 'Completed',
  cancelled: 'Cancelled',
}

const CATEGORY_LABEL: Record<MaintenanceCategory, string> = {
  plumbing: 'Plumbing',
  electrical: 'Electrical',
  hvac: 'HVAC',
  appliance: 'Appliance',
  structural: 'Structural',
  pest: 'Pest Control',
  landscaping: 'Landscaping',
  cleaning: 'Cleaning',
  general: 'General',
  other: 'Other',
}

const STATUS_TABS: { key: 'all' | MaintenanceStatus; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'new', label: 'New' },
  { key: 'assigned', label: 'Assigned' },
  { key: 'in_progress', label: 'In Progress' },
  { key: 'waiting', label: 'Waiting' },
  { key: 'completed', label: 'Completed' },
]

const PRIORITY_FILTERS: { key: 'all' | MaintenancePriority; label: string }[] = [
  { key: 'all', label: 'All Priorities' },
  { key: 'emergency', label: 'Emergency' },
  { key: 'high', label: 'High' },
  { key: 'medium', label: 'Medium' },
  { key: 'low', label: 'Low' },
]

export default function MaintenancePage() {
  const { workOrders, ensureSeeded, deleteWorkOrder } = useMaintenanceStore()
  const { properties, units, ensureSeeded: seedProperties } = usePropertyStore()
  const { vendors, ensureSeeded: seedPeople } = usePeopleStore()
  const navigate = useNavigate()

  const [modalOpen, setModalOpen] = useState(false)
  const [statusFilter, setStatusFilter] = useState<'all' | MaintenanceStatus>('all')
  const [priorityFilter, setPriorityFilter] = useState<'all' | MaintenancePriority>('all')

  useEffect(() => {
    ensureSeeded()
    seedProperties()
    seedPeople()
  }, [ensureSeeded, seedProperties, seedPeople])

  const propertyMap = Object.fromEntries(properties.map((p) => [p.id, p]))
  const unitMap = Object.fromEntries(units.map((u) => [u.id, u]))
  const vendorMap = Object.fromEntries(vendors.map((v) => [v.id, v]))

  const filtered = workOrders.filter((wo) => {
    if (statusFilter !== 'all' && wo.status !== statusFilter) return false
    if (priorityFilter !== 'all' && wo.priority !== priorityFilter) return false
    return true
  })

  const openCount = workOrders.filter(
    (wo) => wo.status === 'new' || wo.status === 'assigned' || wo.status === 'in_progress' || wo.status === 'waiting'
  ).length
  const inProgressCount = workOrders.filter((wo) => wo.status === 'in_progress').length
  const urgentCount = workOrders.filter(
    (wo) =>
      (wo.priority === 'emergency' || wo.priority === 'high') &&
      wo.status !== 'completed' &&
      wo.status !== 'cancelled'
  ).length
  const completedCount = workOrders.filter((wo) => wo.status === 'completed').length

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Maintenance</h1>
          <p className="text-sm text-slate-500 mt-0.5">Work orders and repair tracking</p>
        </div>
        <Button onClick={() => setModalOpen(true)}>
          <Plus className="w-4 h-4 mr-1.5" />
          New Work Order
        </Button>
      </div>

      {/* KPI chips */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <div className="flex items-center gap-2 mb-1">
            <Wrench className="w-4 h-4 text-blue-500" />
            <span className="text-xs text-slate-500 font-medium">Open</span>
          </div>
          <p className="text-2xl font-bold text-blue-600">{openCount}</p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <div className="flex items-center gap-2 mb-1">
            <Clock className="w-4 h-4 text-indigo-500" />
            <span className="text-xs text-slate-500 font-medium">In Progress</span>
          </div>
          <p className="text-2xl font-bold text-indigo-600">{inProgressCount}</p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <div className="flex items-center gap-2 mb-1">
            <AlertTriangle className="w-4 h-4 text-red-500" />
            <span className="text-xs text-slate-500 font-medium">High / Emergency</span>
          </div>
          <p className="text-2xl font-bold text-red-600">{urgentCount}</p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <div className="flex items-center gap-2 mb-1">
            <CheckCircle2 className="w-4 h-4 text-green-500" />
            <span className="text-xs text-slate-500 font-medium">Completed</span>
          </div>
          <p className="text-2xl font-bold text-green-600">{completedCount}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        {/* Status tabs */}
        <div className="flex border-b border-slate-100 overflow-x-auto">
          {STATUS_TABS.map((tab) => {
            const count =
              tab.key === 'all'
                ? workOrders.length
                : workOrders.filter((wo) => wo.status === tab.key).length
            return (
              <button
                key={tab.key}
                onClick={() => setStatusFilter(tab.key)}
                className={cn(
                  'flex items-center gap-1.5 px-4 py-3 text-sm font-medium whitespace-nowrap border-b-2 transition-colors',
                  statusFilter === tab.key
                    ? 'border-navy-700 text-navy-800'
                    : 'border-transparent text-slate-500 hover:text-slate-700'
                )}
              >
                {tab.label}
                <span
                  className={cn(
                    'text-xs rounded-full px-1.5 py-0.5 font-medium',
                    statusFilter === tab.key
                      ? 'bg-navy-100 text-navy-700'
                      : 'bg-slate-100 text-slate-500'
                  )}
                >
                  {count}
                </span>
              </button>
            )
          })}
        </div>

        {/* Priority filter chips */}
        <div className="flex items-center gap-2 px-4 py-3 border-b border-slate-100 flex-wrap">
          {PRIORITY_FILTERS.map((pf) => (
            <button
              key={pf.key}
              onClick={() => setPriorityFilter(pf.key)}
              className={cn(
                'px-3 py-1 rounded-full text-xs font-medium border transition-colors',
                priorityFilter === pf.key
                  ? 'bg-navy-800 text-white border-navy-800'
                  : 'bg-white text-slate-600 border-slate-200 hover:border-slate-400'
              )}
            >
              {pf.label}
            </button>
          ))}
          <span className="ml-auto text-xs text-slate-400">{filtered.length} work orders</span>
        </div>

        {/* Table */}
        {filtered.length === 0 ? (
          <div className="py-16 text-center text-slate-400">
            <Wrench className="w-8 h-8 mx-auto mb-2 opacity-30" />
            <p className="text-sm">No work orders match these filters</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100">
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    Title
                  </th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    Property · Unit
                  </th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    Category
                  </th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    Priority
                  </th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    Vendor
                  </th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    Target Date
                  </th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filtered.map((wo) => {
                  const property = propertyMap[wo.property_id]
                  const unit = wo.unit_id ? unitMap[wo.unit_id] : null
                  const vendor = wo.vendor_id ? vendorMap[wo.vendor_id] : null
                  const isUrgent =
                    (wo.priority === 'emergency' || wo.priority === 'high') &&
                    wo.status !== 'completed' &&
                    wo.status !== 'cancelled'

                  return (
                    <tr
                      key={wo.id}
                      onClick={() => navigate(`/app/maintenance/${wo.id}`)}
                      className={cn(
                        'cursor-pointer transition-colors group',
                        isUrgent ? 'bg-red-50/30 hover:bg-red-50/60' : 'hover:bg-slate-50'
                      )}
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          {isUrgent && (
                            <AlertTriangle className="w-3.5 h-3.5 text-red-500 flex-shrink-0" />
                          )}
                          <span className="font-medium text-slate-900 line-clamp-1">{wo.title}</span>
                        </div>
                        {wo.reported_by && (
                          <p className="text-xs text-slate-400 mt-0.5 truncate">{wo.reported_by}</p>
                        )}
                      </td>
                      <td className="px-4 py-3 text-slate-600">
                        <p className="font-medium text-slate-700 truncate max-w-36">
                          {property?.name ?? '—'}
                        </p>
                        {unit && (
                          <p className="text-xs text-slate-400">Unit {unit.unit_number}</p>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <span className="text-xs text-slate-600 bg-slate-100 px-2 py-0.5 rounded-full">
                          {CATEGORY_LABEL[wo.category]}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={cn(
                            'text-xs font-medium px-2 py-0.5 rounded-full capitalize',
                            PRIORITY_BADGE[wo.priority]
                          )}
                        >
                          {wo.priority}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={cn(
                            'text-xs font-medium px-2 py-0.5 rounded-full',
                            STATUS_BADGE[wo.status]
                          )}
                        >
                          {STATUS_LABEL[wo.status]}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-slate-600 text-xs truncate max-w-32">
                        {vendor ? vendor.company_name : <span className="text-slate-300">—</span>}
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-500 whitespace-nowrap">
                        {wo.target_date ?? <span className="text-slate-300">—</span>}
                      </td>
                      <td className="px-4 py-3">
                        <button
                          onClick={(e) => {
                            e.stopPropagation()
                            deleteWorkOrder(wo.id)
                          }}
                          className="opacity-0 group-hover:opacity-100 text-slate-300 hover:text-red-500 transition-all p-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <WorkOrderModal open={modalOpen} onClose={() => setModalOpen(false)} />
    </div>
  )
}
