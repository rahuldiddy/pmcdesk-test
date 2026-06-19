import { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import {
  Building2, MapPin, User, ChevronRight, Plus, Pencil, Trash2,
  Bed, Bath, Maximize2, DollarSign, Search, Filter,
} from 'lucide-react'
import { usePropertyStore } from '@/store/propertyStore'
import { PropertyModal } from '@/components/rentals/PropertyModal'
import { UnitModal } from '@/components/rentals/UnitModal'
import { Button } from '@/components/ui/Button'
import { Badge, UnitStatusBadge } from '@/components/ui/Badge'
import { cn, formatCurrency } from '@/lib/utils'
import type { Unit, UnitStatus } from '@/types'

const STATUS_FILTERS: { label: string; value: UnitStatus | 'all' }[] = [
  { label: 'All', value: 'all' },
  { label: 'Occupied', value: 'occupied' },
  { label: 'Vacant', value: 'vacant' },
  { label: 'Notice', value: 'notice' },
  { label: 'Maintenance', value: 'maintenance' },
]

const TYPE_LABEL: Record<string, string> = {
  residential: 'Residential',
  commercial: 'Commercial',
  mixed: 'Mixed Use',
}

export default function PropertyDetailPage() {
  const { propertyId } = useParams<{ propertyId: string }>()
  const navigate = useNavigate()
  const { ensureSeeded, getPropertyById, getOwnerById, getUnitsByProperty, getPropertyStats, deleteUnit } =
    usePropertyStore()

  const [propModalOpen, setPropModalOpen] = useState(false)
  const [unitModalOpen, setUnitModalOpen] = useState(false)
  const [editUnit, setEditUnit] = useState<Unit | undefined>()
  const [statusFilter, setStatusFilter] = useState<UnitStatus | 'all'>('all')
  const [search, setSearch] = useState('')

  useEffect(() => {
    ensureSeeded()
  }, [ensureSeeded])

  const property = getPropertyById(propertyId ?? '')
  const owner = property?.owner_id ? getOwnerById(property.owner_id) : undefined
  const allUnits = getUnitsByProperty(propertyId ?? '')
  const stats = getPropertyStats(propertyId ?? '')

  if (!property) {
    return (
      <div className="p-6 text-center py-20">
        <Building2 className="w-12 h-12 text-slate-300 mx-auto mb-3" />
        <p className="text-slate-600 font-medium">Property not found</p>
        <Button className="mt-4" variant="outline" onClick={() => navigate('/app/rentals')}>
          ← Back to Rentals
        </Button>
      </div>
    )
  }

  const filteredUnits = allUnits.filter((u) => {
    const matchStatus = statusFilter === 'all' || u.status === statusFilter
    const matchSearch =
      !search ||
      u.unit_number.toLowerCase().includes(search.toLowerCase()) ||
      (u.tenant_name ?? '').toLowerCase().includes(search.toLowerCase())
    return matchStatus && matchSearch
  })

  const handleEditUnit = (unit: Unit) => {
    setEditUnit(unit)
    setUnitModalOpen(true)
  }

  const handleDeleteUnit = (id: string) => {
    if (confirm('Delete this unit?')) deleteUnit(id)
  }

  const handleAddUnit = () => {
    setEditUnit(undefined)
    setUnitModalOpen(true)
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm text-slate-500 mb-5">
        <Link to="/app/rentals" className="hover:text-navy-700 transition-colors">
          Rentals
        </Link>
        <ChevronRight className="w-4 h-4" />
        <span className="text-slate-900 font-medium">{property.name}</span>
      </nav>

      {/* Property header */}
      <div className="bg-white rounded-xl border border-slate-200 mb-6 overflow-hidden">
        {/* Banner */}
        <div className="h-32 bg-gradient-to-br from-navy-800 to-navy-600 relative flex items-end p-5">
          <div className="absolute top-4 right-4 flex gap-2">
            <Button
              size="sm"
              variant="ghost"
              className="bg-white/20 text-white hover:bg-white/30 border-0"
              onClick={() => setPropModalOpen(true)}
            >
              <Pencil className="w-3.5 h-3.5" />
              Edit Property
            </Button>
          </div>
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-white/20 rounded-xl flex items-center justify-center">
              <Building2 className="w-7 h-7 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white">{property.name}</h1>
              <div className="flex items-center gap-2 mt-1">
                <MapPin className="w-3.5 h-3.5 text-navy-200" />
                <span className="text-navy-100 text-sm">
                  {property.address}, {property.city}, {property.state} {property.zip}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Info row */}
        <div className="px-5 py-4 flex flex-wrap items-center gap-4 border-b border-slate-100">
          <Badge variant="info">{TYPE_LABEL[property.type]}</Badge>
          {owner && (
            <div className="flex items-center gap-1.5 text-sm text-slate-600">
              <User className="w-4 h-4 text-slate-400" />
              <span className="font-medium">{owner.first_name} {owner.last_name}</span>
              <span className="text-slate-400 text-xs">· {owner.email}</span>
            </div>
          )}
          {!owner && (
            <span className="text-sm text-slate-400">No owner assigned</span>
          )}
          {property.notes && (
            <p className="text-xs text-slate-400 truncate max-w-sm">{property.notes}</p>
          )}
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-2 sm:grid-cols-5 divide-x divide-slate-100">
          {[
            { label: 'Total Units', value: stats.total, color: 'text-slate-900' },
            { label: 'Occupied', value: stats.occupied, color: 'text-emerald-600' },
            { label: 'Vacant', value: stats.vacant, color: stats.vacant > 0 ? 'text-blue-600' : 'text-slate-400' },
            { label: 'Notice / Maint.', value: stats.notice + stats.maintenance, color: stats.notice + stats.maintenance > 0 ? 'text-amber-600' : 'text-slate-400' },
            { label: 'Monthly Income', value: formatCurrency(stats.monthlyRent), color: 'text-navy-800' },
          ].map(({ label, value, color }) => (
            <div key={label} className="px-5 py-3 text-center">
              <p className={cn('text-xl font-bold', color)}>{value}</p>
              <p className="text-xs text-slate-400 mt-0.5">{label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Units section */}
      <div className="bg-white rounded-xl border border-slate-200">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <h2 className="font-semibold text-slate-900">Units</h2>
            <Badge variant="neutral">{allUnits.length}</Badge>
          </div>
          <Button size="sm" onClick={handleAddUnit}>
            <Plus className="w-3.5 h-3.5" />
            Add Unit
          </Button>
        </div>

        {/* Unit filters */}
        <div className="flex flex-col sm:flex-row gap-3 px-5 py-3 border-b border-slate-50">
          <div className="relative flex-1 max-w-xs">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search units or tenants..."
              className="w-full h-8 pl-9 pr-3 border border-slate-200 rounded-md text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-navy-500"
            />
          </div>
          <div className="flex items-center gap-1">
            <Filter className="w-4 h-4 text-slate-400" />
            <div className="flex gap-1">
              {STATUS_FILTERS.map(({ label, value }) => (
                <button
                  key={value}
                  onClick={() => setStatusFilter(value)}
                  className={cn(
                    'px-2.5 py-1 rounded text-xs font-medium transition-colors',
                    statusFilter === value
                      ? 'bg-navy-800 text-white'
                      : 'text-slate-500 hover:text-slate-700 hover:bg-slate-100'
                  )}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Units table */}
        {filteredUnits.length === 0 ? (
          <div className="py-12 text-center">
            <p className="text-slate-500 text-sm">No units match your filters</p>
            <Button size="sm" className="mt-3" onClick={handleAddUnit}>
              <Plus className="w-3.5 h-3.5" /> Add Unit
            </Button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100">
                  <th className="text-left px-5 py-2.5 text-xs font-semibold text-slate-500 uppercase tracking-wide">Unit</th>
                  <th className="text-left px-4 py-2.5 text-xs font-semibold text-slate-500 uppercase tracking-wide">Status</th>
                  <th className="text-left px-4 py-2.5 text-xs font-semibold text-slate-500 uppercase tracking-wide">Layout</th>
                  <th className="text-right px-4 py-2.5 text-xs font-semibold text-slate-500 uppercase tracking-wide">Rent/mo</th>
                  <th className="text-right px-4 py-2.5 text-xs font-semibold text-slate-500 uppercase tracking-wide">Deposit</th>
                  <th className="text-left px-4 py-2.5 text-xs font-semibold text-slate-500 uppercase tracking-wide">Tenant</th>
                  <th className="px-4 py-2.5" />
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filteredUnits.map((unit) => (
                  <tr key={unit.id} className="hover:bg-slate-50/50">
                    <td className="px-5 py-3">
                      <div>
                        <p className="font-semibold text-slate-900">Unit {unit.unit_number}</p>
                        {unit.floor && <p className="text-xs text-slate-400">Floor {unit.floor}</p>}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <UnitStatusBadge status={unit.status} />
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3 text-xs text-slate-600">
                        <span className="flex items-center gap-1">
                          <Bed className="w-3.5 h-3.5 text-slate-400" />
                          {unit.bedrooms === 0 ? 'Studio' : `${unit.bedrooms}bd`}
                        </span>
                        <span className="flex items-center gap-1">
                          <Bath className="w-3.5 h-3.5 text-slate-400" />
                          {unit.bathrooms}ba
                        </span>
                        {unit.sqft && (
                          <span className="flex items-center gap-1">
                            <Maximize2 className="w-3 h-3 text-slate-400" />
                            {unit.sqft.toLocaleString()} sqft
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right font-medium text-slate-900">
                      <div className="flex items-center justify-end gap-1">
                        <DollarSign className="w-3.5 h-3.5 text-slate-400" />
                        {unit.rent_amount.toLocaleString()}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right text-slate-500 text-xs">
                      {formatCurrency(unit.deposit_amount)}
                    </td>
                    <td className="px-4 py-3">
                      {unit.tenant_name ? (
                        <span className="text-sm text-slate-700">{unit.tenant_name}</span>
                      ) : (
                        <span className="text-xs text-slate-300">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1 justify-end">
                        <button
                          onClick={() => handleEditUnit(unit)}
                          className="p-1.5 rounded hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition-colors"
                          title="Edit unit"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeleteUnit(unit.id)}
                          className="p-1.5 rounded hover:bg-red-50 text-slate-400 hover:text-red-600 transition-colors"
                          title="Delete unit"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modals */}
      <PropertyModal
        open={propModalOpen}
        onClose={() => setPropModalOpen(false)}
        property={property}
      />
      <UnitModal
        open={unitModalOpen}
        onClose={() => { setUnitModalOpen(false); setEditUnit(undefined) }}
        propertyId={propertyId ?? ''}
        unit={editUnit}
      />
    </div>
  )
}
