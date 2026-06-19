import { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { ArrowLeft, Mail, Phone, MapPin, Building2, Pencil } from 'lucide-react'
import { usePropertyStore } from '@/store/propertyStore'
import { usePeopleStore } from '@/store/peopleStore'
import { Avatar } from '@/components/ui/Avatar'
import { Button } from '@/components/ui/Button'
import { ContactLogSection } from '@/components/people/ContactLogSection'
import { formatCurrency, formatDate } from '@/lib/utils'

export default function OwnerDetailPage() {
  const { ownerId } = useParams<{ ownerId: string }>()
  const navigate = useNavigate()
  const { getOwnerById, properties, getPropertyStats, ensureSeeded } = usePropertyStore()
  const { ensureSeeded: seedPeople } = usePeopleStore()

  useEffect(() => {
    ensureSeeded()
    seedPeople()
  }, [ensureSeeded, seedPeople])

  const owner = getOwnerById(ownerId ?? '')

  if (!owner) {
    return (
      <div className="p-6 text-center">
        <p className="text-slate-500">Owner not found.</p>
        <Button className="mt-4" variant="outline" onClick={() => navigate('/app/owners')}>
          Back to Owners
        </Button>
      </div>
    )
  }

  const ownerProperties = properties.filter((p) => p.owner_id === owner.id)

  const portfolioStats = ownerProperties.reduce(
    (acc, p) => {
      const stats = getPropertyStats(p.id)
      return {
        totalUnits: acc.totalUnits + stats.total,
        occupied: acc.occupied + stats.occupied,
        monthlyRent: acc.monthlyRent + stats.monthlyRent,
      }
    },
    { totalUnits: 0, occupied: 0, monthlyRent: 0 }
  )

  return (
    <div className="p-6 max-w-6xl mx-auto">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-slate-500 mb-4">
        <Link to="/app/owners" className="hover:text-navy-700 transition-colors flex items-center gap-1">
          <ArrowLeft className="h-4 w-4" />
          Owners
        </Link>
        <span>/</span>
        <span className="text-slate-700 font-medium">
          {owner.first_name} {owner.last_name}
        </span>
      </div>

      <div className="grid grid-cols-3 gap-6">
        {/* Left: Profile */}
        <div className="col-span-1 space-y-4">
          {/* Profile card */}
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="bg-navy-800 h-20" />
            <div className="px-5 pb-5">
              <div className="-mt-8 mb-3">
                <Avatar
                  name={`${owner.first_name} ${owner.last_name}`}
                  size="xl"
                  className="ring-4 ring-white"
                />
              </div>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h1 className="text-xl font-bold text-slate-900">
                    {owner.first_name} {owner.last_name}
                  </h1>
                  <p className="text-sm text-slate-500 mt-0.5">Property Owner</p>
                </div>
                <button
                  onClick={() => alert('Owner edit — coming in Phase 4')}
                  className="p-1.5 text-slate-400 hover:text-navy-700 hover:bg-slate-100 rounded mt-1"
                >
                  <Pencil className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Contact info */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
            <h2 className="text-sm font-semibold text-slate-700 uppercase tracking-wide">Contact</h2>
            <div className="space-y-2.5 text-sm">
              <div className="flex items-center gap-2 text-slate-600">
                <Mail className="h-4 w-4 text-slate-400 shrink-0" />
                <a href={`mailto:${owner.email}`} className="hover:text-navy-700 truncate">
                  {owner.email}
                </a>
              </div>
              {owner.phone && (
                <div className="flex items-center gap-2 text-slate-600">
                  <Phone className="h-4 w-4 text-slate-400 shrink-0" />
                  {owner.phone}
                </div>
              )}
              {owner.address && (
                <div className="flex items-start gap-2 text-slate-600">
                  <MapPin className="h-4 w-4 text-slate-400 shrink-0 mt-0.5" />
                  {owner.address}
                </div>
              )}
            </div>
          </div>

          {/* Portfolio summary */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
            <h2 className="text-sm font-semibold text-slate-700 uppercase tracking-wide">Portfolio Summary</h2>
            <div className="grid grid-cols-3 gap-2 text-center">
              <div>
                <div className="text-xl font-bold text-navy-800">{ownerProperties.length}</div>
                <div className="text-xs text-slate-500">Properties</div>
              </div>
              <div>
                <div className="text-xl font-bold text-navy-800">{portfolioStats.totalUnits}</div>
                <div className="text-xs text-slate-500">Units</div>
              </div>
              <div>
                <div className="text-xl font-bold text-green-600">
                  {portfolioStats.totalUnits > 0
                    ? Math.round((portfolioStats.occupied / portfolioStats.totalUnits) * 100)
                    : 0}%
                </div>
                <div className="text-xs text-slate-500">Occupied</div>
              </div>
            </div>
            <div className="pt-2 border-t border-slate-100">
              <div className="text-sm text-slate-500">Monthly Income</div>
              <div className="text-lg font-bold text-slate-800">
                {formatCurrency(portfolioStats.monthlyRent)}
              </div>
            </div>
          </div>

          {owner.notes && (
            <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-2">
              <h2 className="text-sm font-semibold text-slate-700 uppercase tracking-wide">Notes</h2>
              <p className="text-sm text-slate-600 whitespace-pre-line">{owner.notes}</p>
            </div>
          )}
        </div>

        {/* Right: Properties + Contact history */}
        <div className="col-span-2 space-y-6">
          {/* Properties */}
          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <h3 className="text-base font-semibold text-slate-800 mb-4 flex items-center gap-2">
              <Building2 className="h-4 w-4 text-slate-400" />
              Properties ({ownerProperties.length})
            </h3>
            {ownerProperties.length === 0 ? (
              <p className="text-sm text-slate-400">No properties linked to this owner.</p>
            ) : (
              <div className="space-y-2">
                {ownerProperties.map((prop) => {
                  const stats = getPropertyStats(prop.id)
                  return (
                    <Link
                      key={prop.id}
                      to={`/app/rentals/${prop.id}`}
                      className="flex items-center justify-between p-3 rounded-lg border border-slate-100 hover:border-navy-200 hover:bg-navy-50 transition-colors group"
                    >
                      <div>
                        <div className="font-medium text-slate-800 group-hover:text-navy-800">
                          {prop.name}
                        </div>
                        <div className="text-xs text-slate-500 mt-0.5">
                          {prop.address}, {prop.city}, {prop.state}
                        </div>
                      </div>
                      <div className="text-right text-sm">
                        <div className="text-slate-700 font-medium">
                          {stats.occupied}/{stats.total} units
                        </div>
                        <div className="text-slate-500 text-xs">
                          {formatCurrency(stats.monthlyRent)}/mo
                        </div>
                      </div>
                    </Link>
                  )
                })}
              </div>
            )}
          </div>

          {/* Contact history */}
          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <ContactLogSection linkedType="owner" linkedId={owner.id} />
          </div>
        </div>
      </div>
    </div>
  )
}
