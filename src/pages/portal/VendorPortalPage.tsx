import { useEffect } from 'react'
import { Wrench, CheckCircle2, Clock, AlertCircle, ArrowRight } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { useMaintenanceStore } from '@/store/maintenanceStore'
import { usePropertyStore } from '@/store/propertyStore'
import { usePeopleStore } from '@/store/peopleStore'
import { cn } from '@/lib/utils'
import type { MaintenanceStatus } from '@/types'

const STATUS_LABEL: Record<MaintenanceStatus, string> = {
  new: 'New',
  assigned: 'Assigned',
  in_progress: 'In Progress',
  waiting: 'Waiting',
  completed: 'Completed',
  cancelled: 'Cancelled',
}

const STATUS_BADGE: Record<MaintenanceStatus, string> = {
  new: 'bg-slate-100 text-slate-600',
  assigned: 'bg-blue-100 text-blue-700',
  in_progress: 'bg-indigo-100 text-indigo-700',
  waiting: 'bg-amber-100 text-amber-700',
  completed: 'bg-green-100 text-green-700',
  cancelled: 'bg-red-100 text-red-600',
}

const PRIORITY_BADGE: Record<string, string> = {
  low: 'bg-slate-100 text-slate-500',
  medium: 'bg-amber-100 text-amber-700',
  high: 'bg-orange-100 text-orange-700',
  emergency: 'bg-red-100 text-red-700',
}

const NEXT_STATUS: Partial<Record<MaintenanceStatus, MaintenanceStatus>> = {
  new: 'assigned',
  assigned: 'in_progress',
  in_progress: 'waiting',
  waiting: 'completed',
}

const NEXT_STATUS_LABEL: Partial<Record<MaintenanceStatus, string>> = {
  new: 'Mark Assigned',
  assigned: 'Start Work',
  in_progress: 'Mark Waiting',
  waiting: 'Mark Complete',
}

export default function VendorPortalPage() {
  const { user } = useAuth()
  const vendorId = user?.linked_id ?? ''

  const { workOrders, advanceStatus, ensureSeeded: seedMaint } = useMaintenanceStore()
  const { properties, units, ensureSeeded: seedProps } = usePropertyStore()
  const { vendors, ensureSeeded: seedPeople } = usePeopleStore()

  useEffect(() => {
    seedMaint(); seedProps(); seedPeople()
  }, [seedMaint, seedProps, seedPeople])

  const vendor = vendors.find(v => v.id === vendorId)

  const myWorkOrders = workOrders
    .filter(w => w.vendor_id === vendorId)
    .sort((a, b) => {
      if (a.status === 'completed' && b.status !== 'completed') return 1
      if (a.status !== 'completed' && b.status === 'completed') return -1
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    })

  const openCount = myWorkOrders.filter(w => w.status !== 'completed' && w.status !== 'cancelled').length
  const completedCount = myWorkOrders.filter(w => w.status === 'completed').length

  return (
    <div className="max-w-4xl mx-auto p-6">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">
          {vendor ? vendor.company_name : 'Vendor Portal'}
        </h1>
        <p className="text-sm text-slate-500 mt-0.5">
          {vendor?.contact_name && `Contact: ${vendor.contact_name} · `}
          {vendor?.trade_type && <span className="capitalize">{vendor.trade_type}</span>}
        </p>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <p className="text-xs text-slate-400 font-medium mb-1">Total Assigned</p>
          <p className="text-2xl font-bold text-slate-700">{myWorkOrders.length}</p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <p className="text-xs text-slate-400 font-medium mb-1">Open</p>
          <p className="text-2xl font-bold text-amber-600">{openCount}</p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <p className="text-xs text-slate-400 font-medium mb-1">Completed</p>
          <p className="text-2xl font-bold text-green-600">{completedCount}</p>
        </div>
      </div>

      {/* Work orders list */}
      <div className="space-y-3">
        {myWorkOrders.length === 0 ? (
          <div className="bg-white rounded-xl border border-slate-200 py-16 text-center text-slate-400">
            <Wrench className="w-8 h-8 mx-auto mb-2 opacity-30" />
            <p className="text-sm">No work orders assigned to you yet</p>
          </div>
        ) : myWorkOrders.map(wo => {
          const property = properties.find(p => p.id === wo.property_id)
          const unit = units.find(u => u.id === wo.unit_id)
          const nextStatus = NEXT_STATUS[wo.status as MaintenanceStatus]
          const nextLabel = NEXT_STATUS_LABEL[wo.status as MaintenanceStatus]
          const isActive = wo.status !== 'completed' && wo.status !== 'cancelled'

          return (
            <div
              key={wo.id}
              className={cn(
                'bg-white rounded-xl border p-5',
                wo.priority === 'emergency' && isActive ? 'border-red-300 bg-red-50/30' : 'border-slate-200',
              )}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${PRIORITY_BADGE[wo.priority]}`}>
                      {wo.priority}
                    </span>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_BADGE[wo.status as MaintenanceStatus]}`}>
                      {STATUS_LABEL[wo.status as MaintenanceStatus]}
                    </span>
                    {wo.target_date && isActive && (
                      <span className="text-xs text-slate-400">
                        Due: {new Date(wo.target_date).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                  <h3 className="font-semibold text-slate-800">{wo.title}</h3>
                  <div className="flex items-center gap-1.5 mt-1 text-xs text-slate-400">
                    {property && <span>{property.name}</span>}
                    {unit && <><span>·</span><span>Unit {unit.unit_number}</span></>}
                    <span>·</span>
                    <span className="capitalize">{wo.category}</span>
                  </div>
                  {wo.description && (
                    <p className="text-sm text-slate-500 mt-2 line-clamp-2">{wo.description}</p>
                  )}
                  {wo.notes && (
                    <p className="text-xs text-slate-500 bg-slate-50 rounded-md px-3 py-2 mt-2">{wo.notes}</p>
                  )}
                </div>

                {/* Status action */}
                <div className="flex-shrink-0 text-right">
                  {wo.status === 'completed' ? (
                    <div className="flex items-center gap-1.5 text-green-600 text-sm font-medium">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Done</span>
                    </div>
                  ) : wo.status === 'cancelled' ? (
                    <span className="text-xs text-slate-400">Cancelled</span>
                  ) : nextStatus && nextLabel ? (
                    <button
                      onClick={() => advanceStatus(wo.id, nextStatus)}
                      className="flex items-center gap-1.5 px-3 py-2 text-xs font-medium bg-navy-800 text-white rounded-lg hover:bg-navy-700 transition-colors"
                    >
                      {nextLabel}
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  ) : null}
                  {wo.estimated_cost && isActive && (
                    <p className="text-xs text-slate-400 mt-1.5">Est. ${wo.estimated_cost.toLocaleString()}</p>
                  )}
                  {wo.actual_cost && !isActive && (
                    <p className="text-xs text-slate-500 mt-1.5">Actual: ${wo.actual_cost.toLocaleString()}</p>
                  )}
                </div>
              </div>

              {wo.completed_date && (
                <div className="mt-3 pt-3 border-t border-slate-100 flex items-center gap-1.5 text-xs text-slate-400">
                  <Clock className="w-3.5 h-3.5" />
                  Completed {new Date(wo.completed_date).toLocaleDateString()}
                </div>
              )}
              {wo.priority === 'emergency' && isActive && (
                <div className="mt-3 flex items-center gap-1.5 text-xs text-red-600 font-medium">
                  <AlertCircle className="w-3.5 h-3.5" />
                  Emergency — please respond ASAP
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
