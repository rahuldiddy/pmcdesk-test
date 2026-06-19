import { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import {
  ArrowLeft,
  Building2,
  Home,
  HardHat,
  User,
  Calendar,
  DollarSign,
  Wrench,
  AlertTriangle,
  CheckCircle2,
  Pencil,
  Trash2,
} from 'lucide-react'
import { useMaintenanceStore } from '@/store/maintenanceStore'
import { usePropertyStore } from '@/store/propertyStore'
import { usePeopleStore } from '@/store/peopleStore'
import { WorkOrderModal } from '@/components/maintenance/WorkOrderModal'
import { Button } from '@/components/ui/Button'
import { cn } from '@/lib/utils'
import type { MaintenancePriority, MaintenanceStatus, MaintenanceCategory } from '@/types'

const PRIORITY_COLORS: Record<MaintenancePriority, { banner: string; badge: string; icon: string }> = {
  emergency: {
    banner: 'bg-red-600',
    badge: 'bg-red-100 text-red-700 border border-red-200',
    icon: 'text-red-600',
  },
  high: {
    banner: 'bg-orange-500',
    badge: 'bg-orange-100 text-orange-700 border border-orange-200',
    icon: 'text-orange-500',
  },
  medium: {
    banner: 'bg-amber-500',
    badge: 'bg-amber-100 text-amber-700 border border-amber-200',
    icon: 'text-amber-500',
  },
  low: {
    banner: 'bg-slate-400',
    badge: 'bg-slate-100 text-slate-600 border border-slate-200',
    icon: 'text-slate-400',
  },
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
  waiting: 'Waiting on Parts',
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

const STATUS_FLOW: MaintenanceStatus[] = ['new', 'assigned', 'in_progress', 'waiting', 'completed']

function nextStatus(current: MaintenanceStatus): MaintenanceStatus | null {
  const idx = STATUS_FLOW.indexOf(current)
  if (idx === -1 || idx === STATUS_FLOW.length - 1) return null
  return STATUS_FLOW[idx + 1]
}

export default function WorkOrderDetailPage() {
  const { workOrderId } = useParams<{ workOrderId: string }>()
  const { workOrders, advanceStatus, updateWorkOrder, deleteWorkOrder, ensureSeeded } =
    useMaintenanceStore()
  const { properties, units, ensureSeeded: seedProperties } = usePropertyStore()
  const { vendors, ensureSeeded: seedPeople } = usePeopleStore()
  const navigate = useNavigate()

  const [editOpen, setEditOpen] = useState(false)
  const [actualCostInput, setActualCostInput] = useState('')
  const [notesInput, setNotesInput] = useState('')
  const [notesSaved, setNotesSaved] = useState(false)

  useEffect(() => {
    ensureSeeded()
    seedProperties()
    seedPeople()
  }, [ensureSeeded, seedProperties, seedPeople])

  const wo = workOrders.find((w) => w.id === workOrderId)

  useEffect(() => {
    if (wo) {
      setActualCostInput(wo.actual_cost != null ? String(wo.actual_cost) : '')
      setNotesInput(wo.notes ?? '')
    }
  }, [wo])

  if (!wo) {
    return (
      <div className="p-6 text-center text-slate-400">
        <p className="text-lg font-medium">Work order not found</p>
        <Button variant="outline" className="mt-4" onClick={() => navigate('/app/maintenance')}>
          Back to Maintenance
        </Button>
      </div>
    )
  }

  const property = properties.find((p) => p.id === wo.property_id)
  const unit = wo.unit_id ? units.find((u) => u.id === wo.unit_id) : null
  const vendor = wo.vendor_id ? vendors.find((v) => v.id === wo.vendor_id) : null
  const colors = PRIORITY_COLORS[wo.priority]
  const next = nextStatus(wo.status)

  const handleAdvance = () => {
    if (next) advanceStatus(wo.id, next)
  }

  const handleSaveActualCost = () => {
    const val = parseFloat(actualCostInput)
    if (!isNaN(val)) updateWorkOrder(wo.id, { actual_cost: val })
  }

  const handleSaveNotes = () => {
    updateWorkOrder(wo.id, { notes: notesInput })
    setNotesSaved(true)
    setTimeout(() => setNotesSaved(false), 2000)
  }

  const handleDelete = () => {
    deleteWorkOrder(wo.id)
    navigate('/app/maintenance')
  }

  return (
    <div className="p-6 max-w-6xl mx-auto">
      {/* Back nav */}
      <button
        onClick={() => navigate('/app/maintenance')}
        className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-700 mb-4 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        All Work Orders
      </button>

      {/* Priority banner */}
      <div className={cn('rounded-t-2xl px-6 py-4 flex items-center justify-between', colors.banner)}>
        <div className="flex items-center gap-3">
          {wo.priority === 'emergency' ? (
            <AlertTriangle className="w-5 h-5 text-white" />
          ) : (
            <Wrench className="w-5 h-5 text-white" />
          )}
          <div>
            <p className="text-white/70 text-xs font-medium uppercase tracking-wider">
              {wo.priority.charAt(0).toUpperCase() + wo.priority.slice(1)} Priority · {CATEGORY_LABEL[wo.category]}
            </p>
            <h1 className="text-white text-xl font-bold leading-tight">{wo.title}</h1>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span
            className={cn(
              'text-xs font-semibold px-3 py-1 rounded-full bg-white/20 text-white border border-white/30'
            )}
          >
            {STATUS_LABEL[wo.status]}
          </span>
          <button
            onClick={() => setEditOpen(true)}
            className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors"
          >
            <Pencil className="w-4 h-4" />
          </button>
          <button
            onClick={handleDelete}
            className="p-2 rounded-lg bg-white/10 hover:bg-red-500/40 text-white transition-colors"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="flex gap-6 bg-white rounded-b-2xl border border-t-0 border-slate-200 p-6">
        {/* Left sidebar */}
        <div className="w-64 flex-shrink-0 space-y-5">
          {/* Status chip */}
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Status</p>
            <span className={cn('text-sm font-medium px-3 py-1 rounded-full', STATUS_BADGE[wo.status])}>
              {STATUS_LABEL[wo.status]}
            </span>
          </div>

          {/* Advance status */}
          {wo.status !== 'completed' && wo.status !== 'cancelled' && next && (
            <div>
              <Button size="sm" onClick={handleAdvance} className="w-full">
                <CheckCircle2 className="w-3.5 h-3.5 mr-1" />
                Mark as {STATUS_LABEL[next]}
              </Button>
              <button
                onClick={() => advanceStatus(wo.id, 'cancelled')}
                className="mt-2 w-full text-xs text-slate-400 hover:text-red-500 transition-colors text-center"
              >
                Cancel work order
              </button>
            </div>
          )}

          <hr className="border-slate-100" />

          {/* Property */}
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">Property</p>
            {property ? (
              <Link
                to={`/app/rentals/${property.id}`}
                className="flex items-start gap-2 text-sm text-navy-700 hover:underline"
              >
                <Building2 className="w-4 h-4 flex-shrink-0 mt-0.5 text-slate-400" />
                <span>{property.name}</span>
              </Link>
            ) : (
              <span className="text-sm text-slate-400">—</span>
            )}
          </div>

          {/* Unit */}
          {unit && (
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">Unit</p>
              <div className="flex items-center gap-2 text-sm text-slate-700">
                <Home className="w-4 h-4 text-slate-400" />
                Unit {unit.unit_number}
                {unit.tenant_name && (
                  <span className="text-slate-400">— {unit.tenant_name}</span>
                )}
              </div>
            </div>
          )}

          {/* Vendor */}
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">Vendor</p>
            {vendor ? (
              <Link
                to={`/app/vendors/${vendor.id}`}
                className="flex items-start gap-2 text-sm text-navy-700 hover:underline"
              >
                <HardHat className="w-4 h-4 flex-shrink-0 mt-0.5 text-slate-400" />
                <div>
                  <p>{vendor.company_name}</p>
                  <p className="text-xs text-slate-400">{vendor.contact_name}</p>
                </div>
              </Link>
            ) : (
              <span className="text-sm text-slate-400">Not assigned</span>
            )}
          </div>

          {/* Reported by */}
          {wo.reported_by && (
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">Reported By</p>
              <div className="flex items-center gap-2 text-sm text-slate-700">
                <User className="w-4 h-4 text-slate-400" />
                {wo.reported_by}
              </div>
            </div>
          )}

          <hr className="border-slate-100" />

          {/* Dates */}
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Dates</p>
            <div className="space-y-1.5 text-xs text-slate-600">
              <div className="flex items-center gap-2">
                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                <span className="text-slate-400">Created:</span>
                {new Date(wo.created_at).toLocaleDateString()}
              </div>
              {wo.target_date && (
                <div className="flex items-center gap-2">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  <span className="text-slate-400">Target:</span>
                  {wo.target_date}
                </div>
              )}
              {wo.completed_date && (
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-green-500" />
                  <span className="text-slate-400">Completed:</span>
                  {wo.completed_date}
                </div>
              )}
            </div>
          </div>

          <hr className="border-slate-100" />

          {/* Costs */}
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Costs</p>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-400">Estimated</span>
                <span className="font-medium text-slate-700">
                  {wo.estimated_cost != null ? `$${wo.estimated_cost.toLocaleString()}` : '—'}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-400">Actual</span>
                <div className="flex items-center gap-1">
                  <span className="text-slate-300">$</span>
                  <input
                    type="number"
                    min={0}
                    step={0.01}
                    value={actualCostInput}
                    onChange={(e) => setActualCostInput(e.target.value)}
                    onBlur={handleSaveActualCost}
                    placeholder="0.00"
                    className="w-20 text-right text-xs font-medium text-slate-700 border border-slate-200 rounded px-1.5 py-0.5 focus:outline-none focus:ring-1 focus:ring-navy-500"
                  />
                </div>
              </div>
              {wo.estimated_cost != null && wo.actual_cost != null && (
                <div className="flex justify-between pt-1 border-t border-slate-100">
                  <span className="text-slate-400">Variance</span>
                  <span
                    className={cn(
                      'font-medium text-xs',
                      wo.actual_cost <= wo.estimated_cost ? 'text-green-600' : 'text-red-600'
                    )}
                  >
                    {wo.actual_cost <= wo.estimated_cost ? '-' : '+'}$
                    {Math.abs(wo.actual_cost - wo.estimated_cost).toLocaleString()}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right main content */}
        <div className="flex-1 min-w-0 space-y-6">
          {/* Description */}
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Description</p>
            {wo.description ? (
              <p className="text-sm text-slate-700 leading-relaxed">{wo.description}</p>
            ) : (
              <p className="text-sm text-slate-400 italic">No description provided.</p>
            )}
          </div>

          <hr className="border-slate-100" />

          {/* Internal Notes */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Internal Notes</p>
              <button
                onClick={handleSaveNotes}
                className={cn(
                  'text-xs px-2.5 py-1 rounded-md font-medium transition-colors',
                  notesSaved
                    ? 'bg-green-100 text-green-700'
                    : 'bg-navy-50 text-navy-700 hover:bg-navy-100'
                )}
              >
                {notesSaved ? 'Saved!' : 'Save Notes'}
              </button>
            </div>
            <textarea
              value={notesInput}
              onChange={(e) => setNotesInput(e.target.value)}
              rows={4}
              placeholder="Add internal notes, updates, or follow-up items…"
              className="w-full text-sm border border-slate-200 rounded-lg px-3 py-2.5 text-slate-700 placeholder-slate-300 focus:outline-none focus:ring-2 focus:ring-navy-500/20 focus:border-navy-400 resize-none"
            />
          </div>

          <hr className="border-slate-100" />

          {/* Meta footer */}
          <div className="flex flex-wrap gap-4 text-xs text-slate-400">
            <div className="flex items-center gap-1.5">
              <DollarSign className="w-3.5 h-3.5" />
              <span>Category: <strong className="text-slate-600">{CATEGORY_LABEL[wo.category]}</strong></span>
            </div>
            <div className="flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5" />
              <span>
                Opened: <strong className="text-slate-600">{new Date(wo.created_at).toLocaleDateString()}</strong>
              </span>
            </div>
            {unit?.tenant_name && (
              <div className="flex items-center gap-1.5">
                <User className="w-3.5 h-3.5" />
                <span>
                  Tenant: <strong className="text-slate-600">{unit.tenant_name}</strong>
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      <WorkOrderModal open={editOpen} onClose={() => setEditOpen(false)} workOrder={wo} />
    </div>
  )
}
