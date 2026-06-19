import { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import {
  ArrowLeft,
  Mail,
  Phone,
  Home,
  Calendar,
  CheckCircle,
  XCircle,
  ChevronRight,
  Pencil,
  Trash2,
} from 'lucide-react'
import { useLeasingStore } from '@/store/leasingStore'
import { usePropertyStore } from '@/store/propertyStore'
import { Avatar } from '@/components/ui/Avatar'
import { Button } from '@/components/ui/Button'
import { ApplicantModal } from '@/components/leasing/ApplicantModal'
import { LeaseModal } from '@/components/leasing/LeaseModal'
import { formatDate, cn } from '@/lib/utils'
import type { ApplicantStatus } from '@/types'

const STATUS_CONFIG: Record<
  ApplicantStatus,
  { label: string; badge: string }
> = {
  inquiry: { label: 'Inquiry', badge: 'bg-slate-100 text-slate-600' },
  showing: { label: 'Showing Scheduled', badge: 'bg-blue-100 text-blue-700' },
  applied: { label: 'Application Submitted', badge: 'bg-violet-100 text-violet-700' },
  approved: { label: 'Approved', badge: 'bg-green-100 text-green-700' },
  rejected: { label: 'Rejected', badge: 'bg-red-100 text-red-700' },
  converted: { label: 'Converted to Lease', badge: 'bg-navy-100 text-navy-700' },
}

const PIPELINE_STEPS: ApplicantStatus[] = [
  'inquiry',
  'showing',
  'applied',
  'approved',
  'converted',
]

const NEXT_STAGE: Partial<Record<ApplicantStatus, ApplicantStatus>> = {
  inquiry: 'showing',
  showing: 'applied',
  applied: 'approved',
}

export default function ApplicationDetailPage() {
  const { applicantId } = useParams<{ applicantId: string }>()
  const navigate = useNavigate()
  const { getApplicantById, moveApplicant, deleteApplicant, ensureSeeded } = useLeasingStore()
  const { properties, units, ensureSeeded: seedProps } = usePropertyStore()
  const [editOpen, setEditOpen] = useState(false)
  const [leaseOpen, setLeaseOpen] = useState(false)

  useEffect(() => {
    ensureSeeded()
    seedProps()
  }, [ensureSeeded, seedProps])

  const applicant = getApplicantById(applicantId ?? '')

  if (!applicant) {
    return (
      <div className="p-6 text-center">
        <p className="text-slate-500">Applicant not found.</p>
        <Button className="mt-4" variant="outline" onClick={() => navigate('/app/leasing')}>
          Back to Pipeline
        </Button>
      </div>
    )
  }

  const unit = applicant.unit_id ? units.find((u) => u.id === applicant.unit_id) : null
  const property = applicant.property_id
    ? properties.find((p) => p.id === applicant.property_id)
    : null

  const cfg = STATUS_CONFIG[applicant.status]
  const nextStage = NEXT_STAGE[applicant.status]
  const currentStep = PIPELINE_STEPS.indexOf(applicant.status)

  const handleDelete = () => {
    if (confirm('Delete this applicant record? This cannot be undone.')) {
      deleteApplicant(applicant.id)
      navigate('/app/leasing')
    }
  }

  return (
    <div className="p-6 max-w-4xl mx-auto">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-slate-500 mb-4">
        <Link
          to="/app/leasing"
          className="hover:text-navy-700 transition-colors flex items-center gap-1"
        >
          <ArrowLeft className="h-4 w-4" />
          Pipeline
        </Link>
        <span>/</span>
        <span className="text-slate-700 font-medium">
          {applicant.first_name} {applicant.last_name}
        </span>
      </div>

      {/* Pipeline progress bar */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 mb-6">
        <div className="flex items-center">
          {PIPELINE_STEPS.map((step, i) => {
            const isCurrent = step === applicant.status && applicant.status !== 'rejected'
            const isDone =
              applicant.status !== 'rejected' &&
              PIPELINE_STEPS.indexOf(applicant.status) > i
            const isRejected = applicant.status === 'rejected'

            return (
              <div key={step} className="flex items-center flex-1">
                <div className="flex flex-col items-center gap-1">
                  <div
                    className={cn(
                      'h-7 w-7 rounded-full flex items-center justify-center text-xs font-bold border-2 transition-colors',
                      isDone
                        ? 'bg-green-500 border-green-500 text-white'
                        : isCurrent
                        ? 'bg-navy-800 border-navy-800 text-white'
                        : isRejected && step === 'approved'
                        ? 'bg-red-100 border-red-300 text-red-500'
                        : 'bg-white border-slate-200 text-slate-400'
                    )}
                  >
                    {isDone ? '✓' : i + 1}
                  </div>
                  <span
                    className={cn(
                      'text-xs whitespace-nowrap',
                      isCurrent ? 'text-navy-800 font-semibold' : 'text-slate-400'
                    )}
                  >
                    {STATUS_CONFIG[step].label}
                  </span>
                </div>
                {i < PIPELINE_STEPS.length - 1 && (
                  <div
                    className={cn(
                      'flex-1 h-0.5 mx-1 mb-4',
                      isDone ? 'bg-green-400' : 'bg-slate-200'
                    )}
                  />
                )}
              </div>
            )
          })}
          {applicant.status === 'rejected' && (
            <div className="ml-4 flex items-center gap-1 text-red-500 text-sm font-medium">
              <XCircle className="h-4 w-4" />
              Rejected
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-6">
        {/* Left: Profile */}
        <div className="col-span-1 space-y-4">
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="bg-navy-800 h-16" />
            <div className="px-4 pb-4">
              <div className="-mt-6 mb-3">
                <Avatar
                  name={`${applicant.first_name} ${applicant.last_name}`}
                  size="lg"
                  className="ring-4 ring-white"
                />
              </div>
              <div className="flex items-start justify-between">
                <div>
                  <h1 className="text-lg font-bold text-slate-900">
                    {applicant.first_name} {applicant.last_name}
                  </h1>
                  <span
                    className={cn(
                      'inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium mt-1',
                      cfg.badge
                    )}
                  >
                    {cfg.label}
                  </span>
                </div>
                <div className="flex gap-1 mt-1">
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
            </div>
          </div>

          {/* Contact */}
          <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-2.5">
            <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
              Contact
            </h2>
            <div className="flex items-center gap-2 text-sm text-slate-600">
              <Mail className="h-4 w-4 text-slate-400" />
              <a href={`mailto:${applicant.email}`} className="hover:text-navy-700 truncate">
                {applicant.email}
              </a>
            </div>
            {applicant.phone && (
              <div className="flex items-center gap-2 text-sm text-slate-600">
                <Phone className="h-4 w-4 text-slate-400" />
                {applicant.phone}
              </div>
            )}
          </div>

          {/* Target unit */}
          {(unit || property) && (
            <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-2.5">
              <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
                Target Unit
              </h2>
              {property && (
                <Link
                  to={`/app/rentals/${property.id}`}
                  className="flex items-center gap-2 text-sm text-navy-700 hover:underline"
                >
                  <Home className="h-4 w-4 text-slate-400" />
                  {property.name}
                </Link>
              )}
              {unit && (
                <>
                  <div className="text-sm text-slate-600">
                    Unit {unit.unit_number} ·{' '}
                    {unit.bedrooms === 0 ? 'Studio' : `${unit.bedrooms}bd/${unit.bathrooms}ba`}
                    {unit.sqft ? ` · ${unit.sqft} sqft` : ''}
                  </div>
                  <div className="text-sm font-semibold text-slate-700">
                    ${unit.rent_amount.toLocaleString()}/mo
                  </div>
                </>
              )}
            </div>
          )}

          {/* Dates */}
          {(applicant.showing_date || applicant.decision_date) && (
            <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-2.5">
              <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
                Dates
              </h2>
              {applicant.showing_date && (
                <div className="flex items-center gap-2 text-sm text-slate-600">
                  <Calendar className="h-4 w-4 text-slate-400" />
                  Showing: {formatDate(applicant.showing_date)}
                </div>
              )}
              {applicant.decision_date && (
                <div className="flex items-center gap-2 text-sm text-slate-600">
                  {applicant.status === 'approved' || applicant.status === 'converted' ? (
                    <CheckCircle className="h-4 w-4 text-green-500" />
                  ) : (
                    <XCircle className="h-4 w-4 text-red-400" />
                  )}
                  Decision: {formatDate(applicant.decision_date)}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right: Notes + Actions */}
        <div className="col-span-2 space-y-4">
          {/* Notes */}
          {applicant.notes && (
            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <h2 className="text-sm font-semibold text-slate-700 mb-2">Notes</h2>
              <p className="text-sm text-slate-600 whitespace-pre-line">{applicant.notes}</p>
            </div>
          )}

          {/* Actions */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
            <h2 className="text-sm font-semibold text-slate-700">Actions</h2>

            {nextStage && (
              <button
                onClick={() => moveApplicant(applicant.id, nextStage)}
                className="w-full flex items-center justify-between px-4 py-3 bg-navy-50 hover:bg-navy-100 text-navy-800 rounded-lg transition-colors text-sm font-medium"
              >
                <span>Move to {STATUS_CONFIG[nextStage].label}</span>
                <ChevronRight className="h-4 w-4" />
              </button>
            )}

            {applicant.status === 'approved' && (
              <button
                onClick={() => setLeaseOpen(true)}
                className="w-full flex items-center justify-between px-4 py-3 bg-green-50 hover:bg-green-100 text-green-700 rounded-lg transition-colors text-sm font-medium"
              >
                <span>Create Lease & Convert</span>
                <ChevronRight className="h-4 w-4" />
              </button>
            )}

            {applicant.status !== 'rejected' && applicant.status !== 'converted' && (
              <button
                onClick={() => {
                  moveApplicant(applicant.id, 'rejected')
                }}
                className="w-full flex items-center justify-between px-4 py-3 bg-red-50 hover:bg-red-100 text-red-600 rounded-lg transition-colors text-sm font-medium"
              >
                <span>Reject Applicant</span>
                <XCircle className="h-4 w-4" />
              </button>
            )}

            <Link
              to="/app/leases"
              className="w-full flex items-center justify-between px-4 py-3 bg-slate-50 hover:bg-slate-100 text-slate-600 rounded-lg transition-colors text-sm font-medium"
            >
              <span>View All Leases</span>
              <ChevronRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>

      <ApplicantModal open={editOpen} onClose={() => setEditOpen(false)} applicant={applicant} />

      <LeaseModal
        open={leaseOpen}
        onClose={() => {
          setLeaseOpen(false)
          moveApplicant(applicant.id, 'converted')
          navigate('/app/leases')
        }}
      />
    </div>
  )
}
