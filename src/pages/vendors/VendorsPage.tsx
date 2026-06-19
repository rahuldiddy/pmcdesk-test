import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, Plus, Wrench } from 'lucide-react'
import { usePeopleStore } from '@/store/peopleStore'
import { Avatar } from '@/components/ui/Avatar'
import { Button } from '@/components/ui/Button'
import { VendorModal } from '@/components/people/VendorModal'
import { cn } from '@/lib/utils'
import type { VendorTradeType } from '@/types'

const TRADE_LABEL: Record<VendorTradeType, string> = {
  plumbing: 'Plumbing',
  electrical: 'Electrical',
  hvac: 'HVAC',
  general: 'General',
  landscaping: 'Landscaping',
  cleaning: 'Cleaning',
  painting: 'Painting',
  roofing: 'Roofing',
  other: 'Other',
}

const TRADE_BADGE: Record<VendorTradeType, string> = {
  plumbing: 'bg-blue-100 text-blue-700',
  electrical: 'bg-yellow-100 text-yellow-700',
  hvac: 'bg-cyan-100 text-cyan-700',
  general: 'bg-slate-100 text-slate-700',
  landscaping: 'bg-green-100 text-green-700',
  cleaning: 'bg-violet-100 text-violet-700',
  painting: 'bg-pink-100 text-pink-700',
  roofing: 'bg-orange-100 text-orange-700',
  other: 'bg-slate-100 text-slate-600',
}

const TRADE_FILTERS: Array<{ key: VendorTradeType | 'all'; label: string }> = [
  { key: 'all', label: 'All' },
  { key: 'plumbing', label: 'Plumbing' },
  { key: 'electrical', label: 'Electrical' },
  { key: 'hvac', label: 'HVAC' },
  { key: 'general', label: 'General' },
  { key: 'landscaping', label: 'Landscaping' },
  { key: 'cleaning', label: 'Cleaning' },
]

export default function VendorsPage() {
  const navigate = useNavigate()
  const { vendors, ensureSeeded } = usePeopleStore()
  const [search, setSearch] = useState('')
  const [tradeFilter, setTradeFilter] = useState<VendorTradeType | 'all'>('all')
  const [addOpen, setAddOpen] = useState(false)

  useEffect(() => { ensureSeeded() }, [ensureSeeded])

  const filtered = vendors.filter((v) => {
    const q = search.toLowerCase()
    const matchSearch =
      !q ||
      v.company_name.toLowerCase().includes(q) ||
      v.contact_name.toLowerCase().includes(q) ||
      v.email.toLowerCase().includes(q)
    const matchTrade = tradeFilter === 'all' || v.trade_type === tradeFilter
    return matchSearch && matchTrade
  })

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Vendors</h1>
          <p className="text-sm text-slate-500 mt-0.5">{vendors.length} vendors in your network</p>
        </div>
        <Button onClick={() => setAddOpen(true)}>
          <Plus className="h-4 w-4" />
          Add Vendor
        </Button>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl">
        {/* Toolbar */}
        <div className="flex items-center gap-4 px-4 py-3 border-b border-slate-100 flex-wrap">
          <div className="relative flex-1 min-w-48 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search vendors..."
              className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-navy-500"
            />
          </div>
          <div className="flex gap-1 flex-wrap">
            {TRADE_FILTERS.map((tab) => (
              <button
                key={tab.key}
                onClick={() => setTradeFilter(tab.key)}
                className={cn(
                  'px-3 py-1.5 text-sm rounded-lg font-medium transition-colors',
                  tradeFilter === tab.key
                    ? 'bg-navy-800 text-white'
                    : 'text-slate-600 hover:bg-slate-100'
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Table */}
        {filtered.length === 0 ? (
          <div className="text-center py-16 text-slate-400">
            <Wrench className="h-10 w-10 mx-auto mb-3 opacity-30" />
            <p className="font-medium">No vendors found</p>
            <p className="text-sm mt-1">Try adjusting your search or filters</p>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider border-b border-slate-100">
                <th className="px-4 py-3">Company</th>
                <th className="px-4 py-3">Trade</th>
                <th className="px-4 py-3">Contact</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Phone</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((vendor) => (
                <tr
                  key={vendor.id}
                  onClick={() => navigate(`/app/vendors/${vendor.id}`)}
                  className="border-b border-slate-50 hover:bg-slate-50 cursor-pointer transition-colors"
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <Avatar name={vendor.company_name} size="sm" />
                      <span className="font-medium text-slate-900">{vendor.company_name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={cn(
                        'inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium',
                        TRADE_BADGE[vendor.trade_type]
                      )}
                    >
                      {TRADE_LABEL[vendor.trade_type]}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-slate-600">{vendor.contact_name}</td>
                  <td className="px-4 py-3 text-slate-500">{vendor.email}</td>
                  <td className="px-4 py-3 text-slate-500">
                    {vendor.phone ?? <span className="text-slate-300">—</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <VendorModal open={addOpen} onClose={() => setAddOpen(false)} />
    </div>
  )
}
