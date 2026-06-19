import { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import {
  ArrowLeft,
  Calendar,
  DollarSign,
  Home,
  User,
  Pencil,
  Trash2,
  CheckSquare,
  Square,
  AlertTriangle,
} from 'lucide-react'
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

function daysUntil(dateStr: string) {
  return Math.ceil((new Date(dateStr).getTime() - Date.now()) / (1000 * 60 * 60 * 24))
}

export default function LeaseDetailPage() {
  const { leaseId } = useParams<{ leaseId: string }>()
  const navigate = useNavigate()
  const { getLeaseById, deleteLease, toggleChecklistItem, updateLease, ensureSeeded } =
    useLeasingStore()
  const { properties, units, ensureSeeded: seedProps } = usePropertyStore()
  const { getTenantById, ensureSeeded: seedPeople } = usePeopleStore()
  const [editOpen, setEditOpen] = useState(false)

  useEffect(() => {
    ensureSeeded()
    seedProps()
    seedPeople()
  }, [ensureSeeded, seedProps, seedPeople])

  const lease = getLeaseById(leaseId ?? '')

  if (!lease) {
    return (
      <div className="p-6 text-center">
        <p className="text-slate-500">Lease not found.</p>
        <Button className="mt-4" variant="outline" onClick={() => navigate('/app/leases')}>
          Back to Leases
        </Button>
      </div>
    )
  }

  const tenant = getTenantById(lease.tenant_id)
  const unit = units.find((u) => u.id === lease.unit_id)
  const property = properties.find((p) => p.id === lease.property_id)

  const daysLeft = daysUntil(lease.end_date)
  const isExpiringSoon = lease.status === 'active' && daysLeft <= 60 && daysLeft >= 0

  const checklistDone = lease.move_in_checklist.filter((i) => i.checked).length
  const checklistTotal = lease.move_in_checklist.length

  const handleDelete = () => {
    if (confirm('Delete this lease? This cannot be undone.')) {
      deleteLease(lease.id)
      navigate('/app/leases')
    }
  }

  const handleTerminate = () => {
    if (confirm('Mark this lease as terminated?')) {
      updateLease(lease.id, { status: 'terminated' })
    }
  }

  return (
    <div className="p-6 max-w-5xl mx-auto">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-slate-500 mb-4">
        <Link
          to="/app/leases"
          className="hover:text-navy-700 transition-colors flex items-center gap-1"
        >
          <ArrowLeft className="h-4 w-4" />
          Leases
        </Link>
        <span>/</span>
        <span className="text-slate-700 font-medium">
          {tenant ? `${tenant.first_name} ${tenant.last_name}` : 'Lease'} ·{' '}
          {property?.name} {unit ? `Unit ${unit.unit_number}` : ''}
        </span>
      </div>

      {/* Expiring warning */}
      {isExpiringSoon && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-5 flex items-center gap-3">
          <AlertTriangle className="h-5 w-5 text-amber-500 shrink-0" />
          <p className="text-sm text-amber-800 font-medium">
            This lease expires in {daysLeft} day{daysLeft !== 1 ? 's' : ''} on{' '}
            {formatDate(lease.end_date)}. Consider sending a renewal offer.
          </p>
        </div>
      )}

      <div className="grid grid-cols-3 gap-6">
        {/* Left sidebar */}
        <div className="col-span-1 space-y-4">
          {/* Status card */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-700 uppercase tracking-wide">
                Lease Status
              </h2>
              <div className="flex gap-1">
                <button
                  onClick={() => setEditOpen(true)}
                  className="p-1.5 text-slate-400 hover:text-navy-700 hover:bg-slate-100 rounded"
                >
                  <Pencil className="h-4 w-4" />
                </button>
                <button
                  onClick={handleDelete}
                  className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
            <span
              className={cn(
                'inline-flex items-center px-3 py-1 rounded-full text-sm font-medium',
                STATUS_BADGE[lease.status]
              )}
            >
              {STATUS_LABEL[lease.status]}
            </span>
          </div>

          {/* Tenant */}
          {tenant && (
            <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-2">
              <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
                Tenant
              </h2>
              <Link
                to={`/app/tenants/${tenant.id}`}
                className="flex items-center gap-2 text-sm text-navy-700 hover:underline font-medium"
              >
                <User className="h-4 w-4 text-slate-400" />
                {tenant.first_name} {tenant.last_name}
              </Link>
              <div className="text-xs text-slate-500">{tenant.email}</div>
            </div>
          )}

          {/* Unit */}
          {(unit || property) && (
            <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-2">
              <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
                Unit
              </h2>
              {property && (
                <Link
                  to={`/app/rentals/${property.id}`}
                  className="flex items-center gap-2 text-sm text-navy-700 hover:underline font-medium"
                >
                  <Home className="h-4 w-4 text-slate-400" />
                  {property.name}
                </Link>
              )}
              {unit && (
                <div className="text-sm text-slate-600">
                  Unit {unit.unit_number} ·{' '}
                  {unit.bedrooms === 0 ? 'Studio' : `${unit.bedrooms}bd/${unit.bathrooms}ba`}
                  {unit.sqft ? ` · ${unit.sqft} sqft` : ''}
                </div>
              )}
            </div>
          )}

          {/* Financials */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
            <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
              Financials
            </h2>
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-500 flex items-center gap-1.5">
                  <DollarSign className="h-3.5 w-3.5" />
                  Monthly Rent
                </span>
                <span className="font-semibold text-slate-800">
                  {formatCurrency(lease.monthly_rent)}
                </span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-500">Security Deposit</span>
                <span className="font-medium text-slate-700">
                  {formatCurrency(lease.deposit_amount)}
                </span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-500">Annual Value</span>
                <span className="font-medium text-slate-700">
                  {formatCurrency(lease.monthly_rent * 12)}
                </span>
              </div>
            </div>
          </div>

          {/* Dates */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
            <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
              Lease Term
            </h2>
            <div className="space-y-2 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-slate-500 flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5" />
                  Start
                </span>
                <span className="text-slate-700">{formatDate(lease.start_date)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500 flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5" />
                  End
                </span>
                <span className={isExpiringSoon ? 'text-amber-600 font-medium' : 'text-slate-700'}>
                  {formatDate(lease.end_date)}
                  {lease.status === 'active' && daysLeft >= 0 && (
                    <span className="ml-1 text-xs opacity-70">({daysLeft}d)</span>
                  )}
                </span>
              </div>
            </div>
          </div>

          {/* Terminate */}
          {lease.status === 'active' && (
            <button
              onClick={handleTerminate}
              className="w-full px-4 py-2.5 text-sm text-red-600 border border-red-200 rounded-lg hover:bg-red-50 transition-colors"
            >
              Terminate Lease
            </button>
          )}
        </div>

        {/* Right: Checklist + Terms */}
        <div className="col-span-2 space-y-6">
          {/* Move-in checklist */}
          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-semibold text-slate-800">Move-In Checklist</h3>
              <span className="text-sm text-slate-500">
                {checklistDone}/{checklistTotal} complete
              </span>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-1.5 mb-5">
              <div
                className="bg-green-500 h-1.5 rounded-full transition-all"
                style={{ width: `${checklistTotal > 0 ? (checklistDone / checklistTotal) * 100 : 0}%` }}
              />
            </div>
            <div className="space-y-2">
              {lease.move_in_checklist.map((item) => (
                <button
                  key={item.id}
                  onClick={() => toggleChecklistItem(lease.id, item.id)}
                  className={cn(
                    'w-full flex items-center gap-3 px-4 py-3 rounded-lg border text-left transition-colors',
                    item.checked
                      ? 'bg-green-50 border-green-200'
                      : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                  )}
                >
                  {item.checked ? (
                    <CheckSquare className="h-5 w-5 text-green-500 shrink-0" />
                  ) : (
                    <Square className="h-5 w-5 text-slate-300 shrink-0" />
                  )}
                  <span
                    className={cn(
                      'text-sm',
                      item.checked
                        ? 'text-green-700 line-through decoration-green-400'
                        : 'text-slate-700'
                    )}
                  >
                    {item.label}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Terms / Notes */}
          {lease.terms_notes && (
            <div className="bg-white border border-slate-200 rounded-xl p-6">
              <h3 className="text-base font-semibold text-slate-800 mb-3">Terms & Notes</h3>
              <p className="text-sm text-slate-600 whitespace-pre-line">{lease.terms_notes}</p>
            </div>
          )}
        </div>
      </div>

      <LeaseModal open={editOpen} onClose={() => setEditOpen(false)} lease={lease} />
    </div>
  )
}
