import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, Plus, Building2 } from 'lucide-react'
import { usePropertyStore } from '@/store/propertyStore'
import { Avatar } from '@/components/ui/Avatar'
import { Button } from '@/components/ui/Button'
import { formatDate } from '@/lib/utils'

export default function OwnersPage() {
  const navigate = useNavigate()
  const { owners, properties, ensureSeeded } = usePropertyStore()
  const [search, setSearch] = useState('')

  useEffect(() => { ensureSeeded() }, [ensureSeeded])

  const filtered = owners.filter((o) => {
    const q = search.toLowerCase()
    return (
      !q ||
      `${o.first_name} ${o.last_name}`.toLowerCase().includes(q) ||
      o.email.toLowerCase().includes(q) ||
      (o.phone ?? '').includes(q)
    )
  })

  function getPropertyCount(ownerId: string) {
    return properties.filter((p) => p.owner_id === ownerId).length
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Owners</h1>
          <p className="text-sm text-slate-500 mt-0.5">{owners.length} property owners</p>
        </div>
        <Button onClick={() => alert('Owner add form — coming in Phase 4')}>
          <Plus className="h-4 w-4" />
          Add Owner
        </Button>
      </div>

      {/* Search */}
      <div className="bg-white border border-slate-200 rounded-xl">
        <div className="px-4 py-3 border-b border-slate-100">
          <div className="relative max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name or email..."
              className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-navy-500"
            />
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="text-center py-16 text-slate-400">
            <Building2 className="h-10 w-10 mx-auto mb-3 opacity-30" />
            <p className="font-medium">No owners found</p>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider border-b border-slate-100">
                <th className="px-4 py-3">Owner</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Phone</th>
                <th className="px-4 py-3">Properties</th>
                <th className="px-4 py-3">Since</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((owner) => {
                const propCount = getPropertyCount(owner.id)
                return (
                  <tr
                    key={owner.id}
                    onClick={() => navigate(`/app/owners/${owner.id}`)}
                    className="border-b border-slate-50 hover:bg-slate-50 cursor-pointer transition-colors"
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <Avatar
                          name={`${owner.first_name} ${owner.last_name}`}
                          size="sm"
                        />
                        <span className="font-medium text-slate-900">
                          {owner.first_name} {owner.last_name}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-slate-600">{owner.email}</td>
                    <td className="px-4 py-3 text-slate-500">
                      {owner.phone ?? <span className="text-slate-300">—</span>}
                    </td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center gap-1 text-slate-700 font-medium">
                        <Building2 className="h-3.5 w-3.5 text-slate-400" />
                        {propCount}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-500">{formatDate(owner.created_at)}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
