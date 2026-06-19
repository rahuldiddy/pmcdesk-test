import { useEffect, useState } from 'react'
import { Printer, BarChart3, FileText, Calendar, Home } from 'lucide-react'
import { usePropertyStore } from '@/store/propertyStore'
import { useLeasingStore } from '@/store/leasingStore'
import { usePeopleStore } from '@/store/peopleStore'
import { useAccountingStore } from '@/store/accountingStore'
import { Button } from '@/components/ui/Button'
import { cn } from '@/lib/utils'

type ReportKey = 'rent_roll' | 'occupancy' | 'expenses' | 'lease_expiry'

const REPORT_CARDS: { key: ReportKey; title: string; description: string; icon: React.ElementType }[] = [
  { key: 'rent_roll', title: 'Rent Roll', description: 'Active leases with rent, deposit, and tenant details', icon: FileText },
  { key: 'occupancy', title: 'Occupancy Report', description: 'Unit status breakdown per property with occupancy %', icon: Home },
  { key: 'expenses', title: 'Expense Summary', description: 'Property expenses grouped by category with totals', icon: BarChart3 },
  { key: 'lease_expiry', title: 'Lease Expiry Report', description: 'Leases expiring within 90 days sorted by urgency', icon: Calendar },
]

function PrintButton() {
  return (
    <button
      onClick={() => window.print()}
      className="flex items-center gap-1.5 text-xs px-3 py-1.5 border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50 transition-colors"
    >
      <Printer className="w-3.5 h-3.5" />
      Print
    </button>
  )
}

function RentRollReport() {
  const { leases } = useLeasingStore()
  const { properties, units } = usePropertyStore()
  const { tenants } = usePeopleStore()

  const activeLeases = leases.filter(l => l.status === 'active')
  const propertyMap = Object.fromEntries(properties.map(p => [p.id, p]))
  const unitMap = Object.fromEntries(units.map(u => [u.id, u]))
  const tenantMap = Object.fromEntries(tenants.map(t => [t.id, t]))

  const grouped = properties.map(p => ({
    property: p,
    leases: activeLeases.filter(l => l.property_id === p.id),
  })).filter(g => g.leases.length > 0)

  const totalRent = activeLeases.reduce((s, l) => s + l.monthly_rent, 0)

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <div>
          <p className="text-xs text-slate-500">Active leases as of {new Date().toLocaleDateString()}</p>
        </div>
        <PrintButton />
      </div>
      <div className="mb-3 grid grid-cols-3 gap-3">
        <div className="bg-navy-50 rounded-lg p-3">
          <p className="text-xs text-navy-600 font-medium">Active Leases</p>
          <p className="text-xl font-bold text-navy-800">{activeLeases.length}</p>
        </div>
        <div className="bg-green-50 rounded-lg p-3">
          <p className="text-xs text-green-700 font-medium">Monthly Rent</p>
          <p className="text-xl font-bold text-green-800">${totalRent.toLocaleString()}</p>
        </div>
        <div className="bg-slate-50 rounded-lg p-3">
          <p className="text-xs text-slate-600 font-medium">Properties</p>
          <p className="text-xl font-bold text-slate-800">{grouped.length}</p>
        </div>
      </div>
      {grouped.map(({ property, leases: propLeases }) => (
        <div key={property.id} className="mb-4">
          <div className="flex items-center justify-between bg-slate-100 px-3 py-2 rounded-t-lg">
            <span className="text-sm font-semibold text-slate-700">{property.name}</span>
            <span className="text-xs text-slate-500 font-medium">
              ${propLeases.reduce((s, l) => s + l.monthly_rent, 0).toLocaleString()}/mo
            </span>
          </div>
          <table className="w-full text-xs border border-t-0 border-slate-200 rounded-b-lg overflow-hidden">
            <thead className="bg-slate-50">
              <tr>
                <th className="text-left px-3 py-2 text-slate-500 font-medium">Tenant</th>
                <th className="text-left px-3 py-2 text-slate-500 font-medium">Unit</th>
                <th className="text-right px-3 py-2 text-slate-500 font-medium">Rent</th>
                <th className="text-right px-3 py-2 text-slate-500 font-medium">Deposit</th>
                <th className="text-left px-3 py-2 text-slate-500 font-medium">Start</th>
                <th className="text-left px-3 py-2 text-slate-500 font-medium">End</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {propLeases.map(lease => {
                const tenant = tenantMap[lease.tenant_id]
                const unit = unitMap[lease.unit_id]
                return (
                  <tr key={lease.id} className="hover:bg-slate-50">
                    <td className="px-3 py-2 text-slate-800 font-medium">
                      {tenant ? `${tenant.first_name} ${tenant.last_name}` : '—'}
                    </td>
                    <td className="px-3 py-2 text-slate-600">{unit ? `Unit ${unit.unit_number}` : '—'}</td>
                    <td className="px-3 py-2 text-right text-slate-800 font-medium">${lease.monthly_rent.toLocaleString()}</td>
                    <td className="px-3 py-2 text-right text-slate-600">${lease.deposit_amount.toLocaleString()}</td>
                    <td className="px-3 py-2 text-slate-500">{lease.start_date}</td>
                    <td className="px-3 py-2 text-slate-500">{lease.end_date}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      ))}
      <div className="flex justify-end mt-2 border-t border-slate-200 pt-2">
        <span className="text-sm font-bold text-slate-800">Portfolio Total: ${totalRent.toLocaleString()}/month</span>
      </div>
    </div>
  )
}

function OccupancyReport() {
  const { properties, units } = usePropertyStore()

  const rows = properties.map(p => {
    const propUnits = units.filter(u => u.property_id === p.id)
    const occupied = propUnits.filter(u => u.status === 'occupied').length
    const vacant = propUnits.filter(u => u.status === 'vacant').length
    const notice = propUnits.filter(u => u.status === 'notice').length
    const maintenance = propUnits.filter(u => u.status === 'maintenance').length
    const total = propUnits.length
    const rate = total > 0 ? Math.round((occupied / total) * 100) : 0
    return { property: p, total, occupied, vacant, notice, maintenance, rate }
  })

  const portfolioTotal = rows.reduce((s, r) => s + r.total, 0)
  const portfolioOccupied = rows.reduce((s, r) => s + r.occupied, 0)
  const portfolioRate = portfolioTotal > 0 ? Math.round((portfolioOccupied / portfolioTotal) * 100) : 0

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <p className="text-xs text-slate-500">As of {new Date().toLocaleDateString()}</p>
        <PrintButton />
      </div>
      <div className="mb-4 grid grid-cols-4 gap-3">
        <div className="bg-navy-50 rounded-lg p-3">
          <p className="text-xs text-navy-600 font-medium">Portfolio Rate</p>
          <p className="text-xl font-bold text-navy-800">{portfolioRate}%</p>
        </div>
        <div className="bg-green-50 rounded-lg p-3">
          <p className="text-xs text-green-700 font-medium">Occupied</p>
          <p className="text-xl font-bold text-green-800">{portfolioOccupied}</p>
        </div>
        <div className="bg-red-50 rounded-lg p-3">
          <p className="text-xs text-red-600 font-medium">Vacant</p>
          <p className="text-xl font-bold text-red-700">{rows.reduce((s, r) => s + r.vacant, 0)}</p>
        </div>
        <div className="bg-slate-50 rounded-lg p-3">
          <p className="text-xs text-slate-600 font-medium">Total Units</p>
          <p className="text-xl font-bold text-slate-800">{portfolioTotal}</p>
        </div>
      </div>
      <table className="w-full text-xs border border-slate-200 rounded-lg overflow-hidden">
        <thead className="bg-slate-50">
          <tr>
            <th className="text-left px-3 py-2.5 text-slate-500 font-medium">Property</th>
            <th className="text-center px-3 py-2.5 text-slate-500 font-medium">Total</th>
            <th className="text-center px-3 py-2.5 text-green-600 font-medium">Occupied</th>
            <th className="text-center px-3 py-2.5 text-red-500 font-medium">Vacant</th>
            <th className="text-center px-3 py-2.5 text-amber-600 font-medium">Notice</th>
            <th className="text-center px-3 py-2.5 text-orange-600 font-medium">Maint.</th>
            <th className="text-right px-3 py-2.5 text-slate-500 font-medium">Rate</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {rows.map(r => (
            <tr key={r.property.id} className="hover:bg-slate-50">
              <td className="px-3 py-2.5 font-medium text-slate-800">{r.property.name}</td>
              <td className="px-3 py-2.5 text-center text-slate-600">{r.total}</td>
              <td className="px-3 py-2.5 text-center text-green-700 font-medium">{r.occupied}</td>
              <td className="px-3 py-2.5 text-center text-red-600">{r.vacant}</td>
              <td className="px-3 py-2.5 text-center text-amber-600">{r.notice}</td>
              <td className="px-3 py-2.5 text-center text-orange-600">{r.maintenance}</td>
              <td className="px-3 py-2.5 text-right">
                <div className="flex items-center justify-end gap-2">
                  <div className="w-16 bg-slate-200 rounded-full h-1.5">
                    <div className="bg-green-500 h-1.5 rounded-full" style={{ width: `${r.rate}%` }} />
                  </div>
                  <span className="font-semibold text-slate-700 w-8 text-right">{r.rate}%</span>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
        <tfoot className="bg-slate-50 border-t border-slate-200">
          <tr>
            <td className="px-3 py-2.5 font-bold text-slate-700">Portfolio Total</td>
            <td className="px-3 py-2.5 text-center font-bold text-slate-700">{portfolioTotal}</td>
            <td className="px-3 py-2.5 text-center font-bold text-green-700">{portfolioOccupied}</td>
            <td className="px-3 py-2.5 text-center font-bold text-red-600">{rows.reduce((s,r) => s+r.vacant, 0)}</td>
            <td className="px-3 py-2.5 text-center font-bold text-amber-600">{rows.reduce((s,r) => s+r.notice, 0)}</td>
            <td className="px-3 py-2.5 text-center font-bold text-orange-600">{rows.reduce((s,r) => s+r.maintenance, 0)}</td>
            <td className="px-3 py-2.5 text-right font-bold text-slate-700">{portfolioRate}%</td>
          </tr>
        </tfoot>
      </table>
    </div>
  )
}

function ExpenseSummaryReport() {
  const { expenses } = useAccountingStore()
  const { properties } = usePropertyStore()

  const propertyMap = Object.fromEntries(properties.map(p => [p.id, p]))

  const grouped = properties.map(p => ({
    property: p,
    expenses: expenses.filter(e => e.property_id === p.id),
    total: expenses.filter(e => e.property_id === p.id).reduce((s, e) => s + e.amount, 0),
  })).filter(g => g.expenses.length > 0)

  const grandTotal = expenses.reduce((s, e) => s + e.amount, 0)

  const byCategory: Record<string, number> = {}
  expenses.forEach(e => {
    byCategory[e.category] = (byCategory[e.category] ?? 0) + e.amount
  })

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <p className="text-xs text-slate-500">All recorded expenses</p>
        <PrintButton />
      </div>
      <div className="mb-4 grid grid-cols-2 gap-3">
        <div className="bg-red-50 rounded-lg p-3">
          <p className="text-xs text-red-600 font-medium">Total Expenses</p>
          <p className="text-xl font-bold text-red-800">${grandTotal.toLocaleString()}</p>
        </div>
        <div className="bg-slate-50 rounded-lg p-3">
          <p className="text-xs text-slate-600 font-medium">Expense Records</p>
          <p className="text-xl font-bold text-slate-800">{expenses.length}</p>
        </div>
      </div>
      {grouped.map(({ property, expenses: propExp, total }) => (
        <div key={property.id} className="mb-4">
          <div className="flex justify-between items-center bg-slate-100 px-3 py-2 rounded-t-lg">
            <span className="text-sm font-semibold text-slate-700">{property.name}</span>
            <span className="text-xs font-bold text-slate-700">${total.toLocaleString()}</span>
          </div>
          <table className="w-full text-xs border border-t-0 border-slate-200 rounded-b-lg overflow-hidden">
            <thead className="bg-slate-50">
              <tr>
                <th className="text-left px-3 py-2 text-slate-500 font-medium">Category</th>
                <th className="text-left px-3 py-2 text-slate-500 font-medium">Description</th>
                <th className="text-right px-3 py-2 text-slate-500 font-medium">Amount</th>
                <th className="text-left px-3 py-2 text-slate-500 font-medium">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {propExp.map(e => (
                <tr key={e.id} className="hover:bg-slate-50">
                  <td className="px-3 py-2 capitalize text-slate-600">{e.category.replace('_', ' ')}</td>
                  <td className="px-3 py-2 text-slate-500 max-w-xs truncate">{e.description ?? '—'}</td>
                  <td className="px-3 py-2 text-right text-red-600 font-medium">${e.amount.toLocaleString()}</td>
                  <td className="px-3 py-2 text-slate-400">{e.date}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}
      <div className="flex justify-end mt-2 border-t border-slate-200 pt-2">
        <span className="text-sm font-bold text-red-700">Grand Total: ${grandTotal.toLocaleString()}</span>
      </div>
    </div>
  )
}

function LeaseExpiryReport() {
  const { leases } = useLeasingStore()
  const { properties, units } = usePropertyStore()
  const { tenants } = usePeopleStore()

  const now = new Date()
  const cutoff = new Date(now)
  cutoff.setDate(cutoff.getDate() + 90)

  const propertyMap = Object.fromEntries(properties.map(p => [p.id, p]))
  const unitMap = Object.fromEntries(units.map(u => [u.id, u]))
  const tenantMap = Object.fromEntries(tenants.map(t => [t.id, t]))

  const expiring = leases
    .filter(l => {
      if (l.status !== 'active') return false
      const end = new Date(l.end_date)
      return end <= cutoff
    })
    .map(l => {
      const end = new Date(l.end_date)
      const daysLeft = Math.ceil((end.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
      return { lease: l, daysLeft }
    })
    .sort((a, b) => a.daysLeft - b.daysLeft)

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <p className="text-xs text-slate-500">Leases expiring within 90 days of {now.toLocaleDateString()}</p>
        <PrintButton />
      </div>
      {expiring.length === 0 ? (
        <div className="text-center py-12 text-slate-400">
          <Calendar className="w-8 h-8 mx-auto mb-2 opacity-30" />
          <p className="text-sm">No leases expiring in the next 90 days</p>
        </div>
      ) : (
        <table className="w-full text-xs border border-slate-200 rounded-lg overflow-hidden">
          <thead className="bg-slate-50">
            <tr>
              <th className="text-left px-3 py-2.5 text-slate-500 font-medium">Tenant</th>
              <th className="text-left px-3 py-2.5 text-slate-500 font-medium">Property</th>
              <th className="text-left px-3 py-2.5 text-slate-500 font-medium">Unit</th>
              <th className="text-right px-3 py-2.5 text-slate-500 font-medium">Monthly Rent</th>
              <th className="text-left px-3 py-2.5 text-slate-500 font-medium">Expiry Date</th>
              <th className="text-right px-3 py-2.5 text-slate-500 font-medium">Days Left</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {expiring.map(({ lease, daysLeft }) => {
              const tenant = tenantMap[lease.tenant_id]
              const unit = unitMap[lease.unit_id]
              const property = propertyMap[lease.property_id]
              const urgency = daysLeft <= 30 ? 'text-red-600 font-bold' : daysLeft <= 60 ? 'text-amber-600 font-medium' : 'text-slate-600'
              return (
                <tr key={lease.id} className={cn('hover:bg-slate-50', daysLeft <= 30 && 'bg-red-50/40')}>
                  <td className="px-3 py-2.5 font-medium text-slate-800">
                    {tenant ? `${tenant.first_name} ${tenant.last_name}` : '—'}
                  </td>
                  <td className="px-3 py-2.5 text-slate-600 truncate max-w-36">{property?.name ?? '—'}</td>
                  <td className="px-3 py-2.5 text-slate-500">{unit ? `Unit ${unit.unit_number}` : '—'}</td>
                  <td className="px-3 py-2.5 text-right text-slate-800 font-medium">${lease.monthly_rent.toLocaleString()}</td>
                  <td className="px-3 py-2.5 text-slate-500">{lease.end_date}</td>
                  <td className={cn('px-3 py-2.5 text-right', urgency)}>{daysLeft}d</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      )}
    </div>
  )
}

export default function ReportsPage() {
  const { ensureSeeded: seedProperties } = usePropertyStore()
  const { ensureSeeded: seedLeasing } = useLeasingStore()
  const { ensureSeeded: seedPeople } = usePeopleStore()
  const { ensureSeeded: seedAccounting } = useAccountingStore()
  const [activeReport, setActiveReport] = useState<ReportKey>('rent_roll')

  useEffect(() => {
    seedProperties()
    seedLeasing()
    seedPeople()
    seedAccounting()
  }, [seedProperties, seedLeasing, seedPeople, seedAccounting])

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Reports</h1>
        <p className="text-sm text-slate-500 mt-0.5">Pre-built property management reports</p>
      </div>

      {/* Report selector */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        {REPORT_CARDS.map(({ key, title, description, icon: Icon }) => (
          <button
            key={key}
            onClick={() => setActiveReport(key)}
            className={cn(
              'text-left p-4 rounded-xl border transition-all',
              activeReport === key
                ? 'bg-navy-800 border-navy-800 text-white shadow-md'
                : 'bg-white border-slate-200 hover:border-navy-300 hover:shadow-sm'
            )}
          >
            <Icon className={cn('w-5 h-5 mb-2', activeReport === key ? 'text-white' : 'text-navy-600')} />
            <p className={cn('text-sm font-semibold', activeReport === key ? 'text-white' : 'text-slate-800')}>
              {title}
            </p>
            <p className={cn('text-xs mt-0.5 leading-snug', activeReport === key ? 'text-white/70' : 'text-slate-400')}>
              {description}
            </p>
          </button>
        ))}
      </div>

      {/* Active report */}
      <div className="bg-white rounded-xl border border-slate-200 p-5">
        <h2 className="text-lg font-bold text-slate-800 mb-4">
          {REPORT_CARDS.find(r => r.key === activeReport)?.title}
        </h2>
        {activeReport === 'rent_roll' && <RentRollReport />}
        {activeReport === 'occupancy' && <OccupancyReport />}
        {activeReport === 'expenses' && <ExpenseSummaryReport />}
        {activeReport === 'lease_expiry' && <LeaseExpiryReport />}
      </div>
    </div>
  )
}
