import { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import {
  ArrowLeft,
  Mail,
  Phone,
  Calendar,
  Home,
  AlertCircle,
  Tag,
  Pencil,
  Trash2,
} from 'lucide-react'
import { usePeopleStore } from '@/store/peopleStore'
import { usePropertyStore } from '@/store/propertyStore'
import { Avatar } from '@/components/ui/Avatar'
import { Button } from '@/components/ui/Button'
import { TenantModal } from '@/components/people/TenantModal'
import { ContactLogSection } from '@/components/people/ContactLogSection'
import { formatDate, cn } from '@/lib/utils'
import type { TenantStatus } from '@/types'

const STATUS_BADGE: Record<TenantStatus, string> = {
  active: 'bg-green-100 text-green-700',
  past: 'bg-slate-100 text-slate-600',
  applicant: 'bg-blue-100 text-blue-700',
  eviction: 'bg-red-100 text-red-700',
}

const STATUS_LABEL: Record<TenantStatus, string> = {
  active: 'Active Tenant',
  past: 'Past Tenant',
  applicant: 'Applicant',
  eviction: 'Eviction',
}

export default function TenantDetailPage() {
  const { tenantId } = useParams<{ tenantId: string }>()
  const navigate = useNavigate()
  const { getTenantById, deleteTenant, ensureSeeded } = usePeopleStore()
  const { properties, units, ensureSeeded: seedProps } = usePropertyStore()
  const [editOpen, setEditOpen] = useState(false)

  useEffect(() => {
    ensureSeeded()
    seedProps()
  }, [ensureSeeded, seedProps])

  const tenant = getTenantById(tenantId ?? '')

  if (!tenant) {
    return (
      <div className="p-6 text-center">
        <p className="text-slate-500">Tenant not found.</p>
        <Button className="mt-4" variant="outline" onClick={() => navigate('/app/tenants')}>
          Back to Tenants
        </Button>
      </div>
    )
  }

  const unit = tenant.unit_id ? units.find((u) => u.id === tenant.unit_id) : null
  const property = tenant.property_id ? properties.find((p) => p.id === tenant.property_id) : null

  const handleDelete = () => {
    if (confirm(`Delete tenant ${tenant.first_name} ${tenant.last_name}? This cannot be undone.`)) {
      deleteTenant(tenant.id)
      navigate('/app/tenants')
    }
  }

  return (
    <div className="p-6 max-w-6xl mx-auto">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-slate-500 mb-4">
        <Link to="/app/tenants" className="hover:text-navy-700 transition-colors flex items-center gap-1">
          <ArrowLeft className="h-4 w-4" />
          Tenants
        </Link>
        <span>/</span>
        <span className="text-slate-700 font-medium">
          {tenant.first_name} {tenant.last_name}
        </span>
      </div>

      <div className="grid grid-cols-3 gap-6">
        {/* Left: Profile card */}
        <div className="col-span-1 space-y-4">
          {/* Profile */}
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="bg-navy-800 h-20" />
            <div className="px-5 pb-5">
              <div className="-mt-8 mb-3">
                <Avatar
                  name={`${tenant.first_name} ${tenant.last_name}`}
                  size="xl"
                  className="ring-4 ring-white"
                />
              </div>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h1 className="text-xl font-bold text-slate-900">
                    {tenant.first_name} {tenant.last_name}
                  </h1>
                  <span
                    className={cn(
                      'inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium mt-1',
                      STATUS_BADGE[tenant.status]
                    )}
                  >
                    {STATUS_LABEL[tenant.status]}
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

          {/* Contact info */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
            <h2 className="text-sm font-semibold text-slate-700 uppercase tracking-wide">Contact</h2>
            <div className="space-y-2.5 text-sm">
              <div className="flex items-center gap-2 text-slate-600">
                <Mail className="h-4 w-4 text-slate-400 shrink-0" />
                <a href={`mailto:${tenant.email}`} className="hover:text-navy-700 truncate">
                  {tenant.email}
                </a>
              </div>
              {tenant.phone && (
                <div className="flex items-center gap-2 text-slate-600">
                  <Phone className="h-4 w-4 text-slate-400 shrink-0" />
                  {tenant.phone}
                </div>
              )}
              {tenant.dob && (
                <div className="flex items-center gap-2 text-slate-600">
                  <Calendar className="h-4 w-4 text-slate-400 shrink-0" />
                  DOB: {formatDate(tenant.dob)}
                </div>
              )}
            </div>
          </div>

          {/* Unit */}
          {(unit || property) && (
            <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
              <h2 className="text-sm font-semibold text-slate-700 uppercase tracking-wide">
                Current Unit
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
                <div className="text-sm text-slate-600">
                  Unit {unit.unit_number} · {unit.bedrooms}bd / {unit.bathrooms}ba
                  {unit.sqft ? ` · ${unit.sqft} sqft` : ''}
                </div>
              )}
              {unit && (
                <div className="text-sm font-medium text-slate-700">
                  ${unit.rent_amount.toLocaleString()}/mo
                </div>
              )}
            </div>
          )}

          {/* Emergency contact */}
          {(tenant.emergency_contact_name || tenant.emergency_contact_phone) && (
            <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
              <h2 className="text-sm font-semibold text-slate-700 uppercase tracking-wide flex items-center gap-1.5">
                <AlertCircle className="h-4 w-4 text-amber-500" />
                Emergency Contact
              </h2>
              <div className="text-sm text-slate-600 space-y-1">
                {tenant.emergency_contact_name && <p>{tenant.emergency_contact_name}</p>}
                {tenant.emergency_contact_phone && <p>{tenant.emergency_contact_phone}</p>}
              </div>
            </div>
          )}

          {/* Tags */}
          {(tenant.tags ?? []).length > 0 && (
            <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
              <h2 className="text-sm font-semibold text-slate-700 uppercase tracking-wide flex items-center gap-1.5">
                <Tag className="h-4 w-4 text-slate-400" />
                Tags
              </h2>
              <div className="flex flex-wrap gap-1.5">
                {(tenant.tags ?? []).map((tag) => (
                  <span
                    key={tag}
                    className="px-2 py-0.5 bg-navy-50 text-navy-700 rounded-full text-xs font-medium"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Notes */}
          {tenant.notes && (
            <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-2">
              <h2 className="text-sm font-semibold text-slate-700 uppercase tracking-wide">Notes</h2>
              <p className="text-sm text-slate-600 whitespace-pre-line">{tenant.notes}</p>
            </div>
          )}
        </div>

        {/* Right: Contact history */}
        <div className="col-span-2">
          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <ContactLogSection linkedType="tenant" linkedId={tenant.id} />
          </div>
        </div>
      </div>

      <TenantModal open={editOpen} onClose={() => setEditOpen(false)} tenant={tenant} />
    </div>
  )
}
