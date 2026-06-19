import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Building2, Plus, Search, MapPin, User, LayoutGrid, List,
  TrendingUp, ChevronRight, MoreHorizontal, Pencil, Trash2,
} from 'lucide-react'
import { usePropertyStore } from '@/store/propertyStore'
import { PropertyModal } from '@/components/rentals/PropertyModal'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { cn, formatCurrency } from '@/lib/utils'
import type { Property, PropertyType } from '@/types'

const TYPE_FILTER: { label: string; value: PropertyType | 'all' }[] = [
  { label: 'All', value: 'all' },
  { label: 'Residential', value: 'residential' },
  { label: 'Commercial', value: 'commercial' },
  { label: 'Mixed Use', value: 'mixed' },
]

const TYPE_BADGE: Record<PropertyType, 'info' | 'warning' | 'neutral'> = {
  residential: 'info',
  commercial: 'warning',
  mixed: 'neutral',
}

export default function PropertiesPage() {
  const navigate = useNavigate()
  const { properties, units, owners, ensureSeeded, deleteProperty, getPropertyStats } =
    usePropertyStore()

  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState<PropertyType | 'all'>('all')
  const [view, setView] = useState<'grid' | 'table'>('grid')
  const [modalOpen, setModalOpen] = useState(false)
  const [editProperty, setEditProperty] = useState<Property | undefined>()
  const [menuOpen, setMenuOpen] = useState<string | null>(null)

  useEffect(() => {
    ensureSeeded()
  }, [ensureSeeded])

  const filtered = properties.filter((p) => {
    const matchSearch =
      !search ||
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.address.toLowerCase().includes(search.toLowerCase()) ||
      p.city.toLowerCase().includes(search.toLowerCase())
    const matchType = typeFilter === 'all' || p.type === typeFilter
    return matchSearch && matchType
  })

  // Portfolio-level stats
  const totalUnits = units.length
  const occupiedUnits = units.filter((u) => u.status === 'occupied').length
  const vacantUnits = units.filter((u) => u.status === 'vacant').length
  const occupancyPct = totalUnits > 0 ? Math.round((occupiedUnits / totalUnits) * 100) : 0

  const ownerName = (ownerId?: string) => {
    if (!ownerId) return null
    const o = owners.find((x) => x.id === ownerId)
    return o ? `${o.first_name} ${o.last_name}` : null
  }

  const handleEdit = (p: Property) => {
    setEditProperty(p)
    setModalOpen(true)
    setMenuOpen(null)
  }

  const handleDelete = (id: string) => {
    if (confirm('Delete this property and all its units?')) {
      deleteProperty(id)
    }
    setMenuOpen(null)
  }

  const handleAdd = () => {
    setEditProperty(undefined)
    setModalOpen(true)
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Page header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Rentals</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            {properties.length} {properties.length === 1 ? 'property' : 'properties'}
          </p>
        </div>
        <Button onClick={handleAdd}>
          <Plus className="w-4 h-4" />
          Add Property
        </Button>
      </div>

      {/* Portfolio stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
        {[
          { label: 'Total Properties', value: properties.length, icon: Building2, color: 'text-navy-700 bg-navy-50' },
          { label: 'Total Units', value: totalUnits, icon: LayoutGrid, color: 'text-blue-700 bg-blue-50' },
          { label: 'Occupancy Rate', value: `${occupancyPct}%`, icon: TrendingUp, color: 'text-emerald-700 bg-emerald-50' },
          { label: 'Vacant Units', value: vacantUnits, icon: Search, color: 'text-amber-700 bg-amber-50' },
        ].map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="bg-white rounded-lg border border-slate-200 p-4 flex items-center gap-3">
            <div className={cn('w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0', color)}>
              <Icon className="w-4 h-4" />
            </div>
            <div>
              <p className="text-lg font-bold text-slate-900 leading-tight">{value}</p>
              <p className="text-xs text-slate-500">{label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Filters row */}
      <div className="flex flex-col sm:flex-row gap-3 mb-5">
        {/* Search */}
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or address..."
            className="w-full h-9 pl-9 pr-3 border border-slate-300 rounded-md text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-navy-500"
          />
        </div>

        {/* Type tabs */}
        <div className="flex items-center gap-1 bg-slate-100 rounded-md p-1">
          {TYPE_FILTER.map(({ label, value }) => (
            <button
              key={value}
              onClick={() => setTypeFilter(value)}
              className={cn(
                'px-3 py-1.5 rounded text-xs font-medium transition-colors',
                typeFilter === value
                  ? 'bg-white text-slate-800 shadow-sm'
                  : 'text-slate-500 hover:text-slate-700'
              )}
            >
              {label}
            </button>
          ))}
        </div>

        {/* View toggle */}
        <div className="flex items-center gap-1 bg-slate-100 rounded-md p-1 ml-auto">
          <button
            onClick={() => setView('grid')}
            className={cn('p-1.5 rounded transition-colors', view === 'grid' ? 'bg-white shadow-sm text-slate-700' : 'text-slate-400 hover:text-slate-600')}
          >
            <LayoutGrid className="w-4 h-4" />
          </button>
          <button
            onClick={() => setView('table')}
            className={cn('p-1.5 rounded transition-colors', view === 'table' ? 'bg-white shadow-sm text-slate-700' : 'text-slate-400 hover:text-slate-600')}
          >
            <List className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Content */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 py-16 text-center">
          <Building2 className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <p className="text-slate-600 font-medium">No properties found</p>
          <p className="text-sm text-slate-400 mt-1">
            {search ? 'Try adjusting your search' : 'Add your first property to get started'}
          </p>
          {!search && (
            <Button className="mt-4" onClick={handleAdd}>
              <Plus className="w-4 h-4" />
              Add Property
            </Button>
          )}
        </div>
      ) : view === 'grid' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((prop) => {
            const stats = getPropertyStats(prop.id)
            const owner = ownerName(prop.owner_id)
            return (
              <div
                key={prop.id}
                className="bg-white rounded-xl border border-slate-200 hover:border-navy-300 hover:shadow-md transition-all cursor-pointer group relative"
                onClick={() => navigate(`/app/rentals/${prop.id}`)}
              >
                {/* Photo placeholder */}
                <div className="h-36 bg-gradient-to-br from-navy-800 to-navy-600 rounded-t-xl flex items-center justify-center relative overflow-hidden">
                  <Building2 className="w-12 h-12 text-white/30" />
                  <div className="absolute top-3 left-3">
                    <Badge variant={TYPE_BADGE[prop.type]}>
                      {prop.type.charAt(0).toUpperCase() + prop.type.slice(1)}
                    </Badge>
                  </div>
                  {/* Actions menu */}
                  <div
                    className="absolute top-3 right-3"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      onClick={() => setMenuOpen(menuOpen === prop.id ? null : prop.id)}
                      className="w-7 h-7 bg-white/20 hover:bg-white/30 rounded text-white flex items-center justify-center transition-colors"
                    >
                      <MoreHorizontal className="w-4 h-4" />
                    </button>
                    {menuOpen === prop.id && (
                      <div className="absolute right-0 top-8 bg-white rounded-lg shadow-lg border border-slate-200 py-1 w-36 z-10">
                        <button
                          onClick={() => handleEdit(prop)}
                          className="flex items-center gap-2 w-full px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"
                        >
                          <Pencil className="w-3.5 h-3.5" /> Edit
                        </button>
                        <button
                          onClick={() => handleDelete(prop.id)}
                          className="flex items-center gap-2 w-full px-3 py-2 text-sm text-red-600 hover:bg-red-50"
                        >
                          <Trash2 className="w-3.5 h-3.5" /> Delete
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                <div className="p-4">
                  <h3 className="font-semibold text-slate-900 text-sm mb-1 group-hover:text-navy-800 transition-colors">
                    {prop.name}
                  </h3>
                  <div className="flex items-center gap-1 text-xs text-slate-400 mb-3">
                    <MapPin className="w-3 h-3 flex-shrink-0" />
                    {prop.address}, {prop.city}, {prop.state}
                  </div>

                  {/* Stats */}
                  <div className="grid grid-cols-3 gap-2 mb-3">
                    <div className="text-center p-2 bg-slate-50 rounded-md">
                      <p className="text-sm font-bold text-slate-800">{stats.total}</p>
                      <p className="text-xs text-slate-400">Units</p>
                    </div>
                    <div className="text-center p-2 bg-emerald-50 rounded-md">
                      <p className="text-sm font-bold text-emerald-700">{stats.occupancyPct}%</p>
                      <p className="text-xs text-slate-400">Occupied</p>
                    </div>
                    <div className={cn('text-center p-2 rounded-md', stats.vacant > 0 ? 'bg-blue-50' : 'bg-slate-50')}>
                      <p className={cn('text-sm font-bold', stats.vacant > 0 ? 'text-blue-700' : 'text-slate-500')}>
                        {stats.vacant}
                      </p>
                      <p className="text-xs text-slate-400">Vacant</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                    {owner ? (
                      <div className="flex items-center gap-1.5 text-xs text-slate-500">
                        <User className="w-3 h-3" />
                        {owner}
                      </div>
                    ) : (
                      <span className="text-xs text-slate-300">No owner assigned</span>
                    )}
                    <span className="text-xs font-medium text-navy-700">
                      {formatCurrency(stats.monthlyRent)}/mo
                    </span>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      ) : (
        /* Table view */
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50">
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Property</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Type</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Location</th>
                <th className="text-center px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Units</th>
                <th className="text-center px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Occupancy</th>
                <th className="text-right px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Monthly Income</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Owner</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filtered.map((prop) => {
                const stats = getPropertyStats(prop.id)
                const owner = ownerName(prop.owner_id)
                return (
                  <tr
                    key={prop.id}
                    className="hover:bg-slate-50 cursor-pointer"
                    onClick={() => navigate(`/app/rentals/${prop.id}`)}
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-navy-800 rounded-lg flex items-center justify-center flex-shrink-0">
                          <Building2 className="w-4 h-4 text-white" />
                        </div>
                        <span className="font-medium text-slate-900">{prop.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={TYPE_BADGE[prop.type]}>
                        {prop.type.charAt(0).toUpperCase() + prop.type.slice(1)}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-slate-500 text-xs">
                      {prop.city}, {prop.state}
                    </td>
                    <td className="px-4 py-3 text-center font-medium text-slate-700">{stats.total}</td>
                    <td className="px-4 py-3 text-center">
                      <span className={cn('font-medium', stats.occupancyPct >= 90 ? 'text-emerald-600' : stats.occupancyPct >= 75 ? 'text-amber-600' : 'text-red-600')}>
                        {stats.occupancyPct}%
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right font-medium text-slate-900">
                      {formatCurrency(stats.monthlyRent)}
                    </td>
                    <td className="px-4 py-3 text-slate-500 text-xs">{owner ?? '—'}</td>
                    <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleEdit(prop)}
                          className="p-1.5 rounded hover:bg-slate-100 text-slate-400 hover:text-slate-600"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => navigate(`/app/rentals/${prop.id}`)}
                          className="p-1.5 rounded hover:bg-slate-100 text-slate-400 hover:text-navy-600"
                        >
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Modals */}
      <PropertyModal
        open={modalOpen}
        onClose={() => { setModalOpen(false); setEditProperty(undefined) }}
        property={editProperty}
      />
    </div>
  )
}
