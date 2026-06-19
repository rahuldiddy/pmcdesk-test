import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, User, Home, Calendar } from 'lucide-react'
import { useLeasingStore } from '@/store/leasingStore'
import { usePropertyStore } from '@/store/propertyStore'
import { Avatar } from '@/components/ui/Avatar'
import { Button } from '@/components/ui/Button'
import { ApplicantModal } from '@/components/leasing/ApplicantModal'
import { formatDate, cn } from '@/lib/utils'
import type { ApplicantStatus, Applicant } from '@/types'

const COLUMNS: Array<{
  status: ApplicantStatus
  label: string
  color: string
  dot: string
}> = [
  { status: 'inquiry', label: 'Inquiry', color: 'border-t-slate-400', dot: 'bg-slate-400' },
  { status: 'showing', label: 'Showing', color: 'border-t-blue-400', dot: 'bg-blue-400' },
  { status: 'applied', label: 'Applied', color: 'border-t-violet-500', dot: 'bg-violet-500' },
  { status: 'approved', label: 'Approved', color: 'border-t-green-500', dot: 'bg-green-500' },
  { status: 'rejected', label: 'Rejected', color: 'border-t-red-400', dot: 'bg-red-400' },
  { status: 'converted', label: 'Converted', color: 'border-t-navy-600', dot: 'bg-navy-600' },
]

const NEXT_STAGE: Partial<Record<ApplicantStatus, ApplicantStatus>> = {
  inquiry: 'showing',
  showing: 'applied',
  applied: 'approved',
  approved: 'converted',
}

export default function PipelinePage() {
  const navigate = useNavigate()
  const { applicants, ensureSeeded, moveApplicant } = useLeasingStore()
  const { properties, units, ensureSeeded: seedProps } = usePropertyStore()
  const [addOpen, setAddOpen] = useState(false)

  useEffect(() => {
    ensureSeeded()
    seedProps()
  }, [ensureSeeded, seedProps])

  function getUnitLabel(a: Applicant) {
    if (!a.unit_id) return null
    const unit = units.find((u) => u.id === a.unit_id)
    const prop = a.property_id ? properties.find((p) => p.id === a.property_id) : null
    if (!unit) return null
    return prop ? `${prop.name} · ${unit.unit_number}` : `Unit ${unit.unit_number}`
  }

  const totalActive = applicants.filter(
    (a) => a.status !== 'converted' && a.status !== 'rejected'
  ).length

  return (
    <div className="p-6 max-w-full">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Leasing Pipeline</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            {totalActive} active prospects · {applicants.filter((a) => a.status === 'converted').length} converted
          </p>
        </div>
        <Button onClick={() => setAddOpen(true)}>
          <Plus className="h-4 w-4" />
          Add Applicant
        </Button>
      </div>

      {/* Kanban */}
      <div className="flex gap-4 overflow-x-auto pb-4">
        {COLUMNS.map((col) => {
          const cards = applicants.filter((a) => a.status === col.status)
          const nextStage = NEXT_STAGE[col.status]

          return (
            <div key={col.status} className="flex-none w-72">
              {/* Column header */}
              <div className="flex items-center gap-2 mb-3">
                <div className={`h-2.5 w-2.5 rounded-full ${col.dot}`} />
                <span className="font-semibold text-slate-700 text-sm">{col.label}</span>
                <span className="ml-auto text-xs text-slate-400 bg-slate-100 rounded-full px-2 py-0.5">
                  {cards.length}
                </span>
              </div>

              {/* Cards */}
              <div className={`min-h-32 bg-slate-50 rounded-xl border-t-4 ${col.color} p-2 space-y-2`}>
                {cards.length === 0 && (
                  <div className="text-center py-8 text-slate-300 text-xs">No applicants</div>
                )}
                {cards.map((applicant) => {
                  const unitLabel = getUnitLabel(applicant)
                  return (
                    <div
                      key={applicant.id}
                      className="bg-white border border-slate-200 rounded-lg p-3 shadow-sm hover:shadow-md hover:border-navy-200 transition-all cursor-pointer group"
                      onClick={() => navigate(`/app/leasing/${applicant.id}`)}
                    >
                      <div className="flex items-start gap-2.5">
                        <Avatar
                          name={`${applicant.first_name} ${applicant.last_name}`}
                          size="sm"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-slate-800 text-sm truncate">
                            {applicant.first_name} {applicant.last_name}
                          </p>
                          <p className="text-xs text-slate-400 truncate">{applicant.email}</p>
                        </div>
                      </div>

                      {unitLabel && (
                        <div className="flex items-center gap-1 mt-2 text-xs text-slate-500">
                          <Home className="h-3 w-3 shrink-0" />
                          <span className="truncate">{unitLabel}</span>
                        </div>
                      )}

                      {applicant.showing_date && col.status === 'showing' && (
                        <div className="flex items-center gap-1 mt-1 text-xs text-blue-600">
                          <Calendar className="h-3 w-3 shrink-0" />
                          {formatDate(applicant.showing_date)}
                        </div>
                      )}

                      <div className="flex items-center justify-between mt-2.5 pt-2 border-t border-slate-50">
                        <span className="text-xs text-slate-400">
                          {formatDate(applicant.created_at)}
                        </span>
                        {nextStage && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation()
                              moveApplicant(applicant.id, nextStage)
                            }}
                            className="text-xs text-navy-600 hover:text-navy-800 font-medium opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            Move →
                          </button>
                        )}
                        {col.status === 'approved' && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation()
                              navigate(`/app/leasing/${applicant.id}`)
                            }}
                            className="text-xs text-green-600 hover:text-green-800 font-medium opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            Create Lease →
                          </button>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )
        })}
      </div>

      <ApplicantModal open={addOpen} onClose={() => setAddOpen(false)} />
    </div>
  )
}
