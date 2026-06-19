import { useEffect, useState } from 'react'
import { Building2, Home, DollarSign, Wrench, TrendingUp, AlertCircle } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { usePropertyStore } from '@/store/propertyStore'
import { useAccountingStore } from '@/store/accountingStore'
import { useMaintenanceStore } from '@/store/maintenanceStore'
import { cn } from '@/lib/utils'
import type { UnitStatus } from '@/types'

const TABS = ['My Properties', 'Financials', 'Work Orders'] as const
type Tab = typeof TABS[number]

const UNIT_STATUS_COLOR: Record<UnitStatus, string> = {
  occupied: 'bg-green-500',
  vacant: 'bg-slate-300',
  notice: 'bg-amber-400',
  maintenance: 'bg-orange-400',
}

const WO_STATUS_BADGE: Record<string, string> = {
  new: 'bg-slate-100 text-slate-600',
  assigned: 'bg-blue-100 text-blue-700',
  in_progress: 'bg-indigo-100 text-indigo-700',
  waiting: 'bg-amber-100 text-amber-700',
  completed: 'bg-green-100 text-green-700',
  cancelled: 'bg-red-100 text-red-600',
}

const WO_PRIORITY_BADGE: Record<string, string> = {
  low: 'bg-slate-100 text-slate-500',
  medium: 'bg-amber-100 text-amber-700',
  high: 'bg-orange-100 text-orange-700',
  emergency: 'bg-red-100 text-red-700',
}

function KpiChip({ icon: Icon, label, value, sub, color }: {
  icon: React.ElementType; label: string; value: string | number; sub?: string; color: string
}) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5">
      <div className="flex items-center gap-2 mb-1">
        <Icon className={`w-4 h-4 ${color}`} />
        <span className="text-xs text-slate-500 font-medium">{label}</span>
      </div>
      <p className={`text-2xl font-bold ${color}`}>{value}</p>
      {sub && <p className="text-xs text-slate-400 mt-0.5">{sub}</p>}
    </div>
  )
}

export default function OwnerPortalPage() {
  const { user } = useAuth()
  const ownerId = user?.linked_id ?? ''

  const { properties, units, owners, ensureSeeded: seedProps } = usePropertyStore()
  const { charges, payments, expenses, ensureSeeded: seedAccounting } = useAccountingStore()
  const { workOrders, ensureSeeded: seedMaint } = useMaintenanceStore()

  const [activeTab, setActiveTab] = useState<Tab>('My Properties')

  useEffect(() => {
    seedProps(); seedAccounting(); seedMaint()
  }, [seedProps, seedAccounting, seedMaint])

  const owner = owners.find(o => o.id === ownerId)
  const myProperties = properties.filter(p => p.owner_id === ownerId)
  const myPropertyIds = new Set(myProperties.map(p => p.id))

  const myUnits = units.filter(u => myPropertyIds.has(u.property_id))
  const myUnitIds = new Set(myUnits.map(u => u.id))

  const occupiedCount = myUnits.filter(u => u.status === 'occupied').length
  const vacantCount = myUnits.filter(u => u.status === 'vacant').length
  const occupancyRate = myUnits.length > 0 ? Math.round((occupiedCount / myUnits.length) * 100) : 0

  const myCharges = charges.filter(c => myUnitIds.has(c.unit_id))
  const myPayments = payments.filter(p => myUnitIds.has(
    charges.find(c => c.id === p.charge_id)?.unit_id ?? ''
  ))
  const myExpenses = expenses.filter(e => myPropertyIds.has(e.property_id))

  const totalCharged = myCharges.reduce((s, c) => s + c.amount, 0)
  const totalCollected = myPayments.reduce((s, p) => s + p.amount, 0)
  const totalExpenses = myExpenses.reduce((s, e) => s + e.amount, 0)
  const netIncome = totalCollected - totalExpenses

  const openWorkOrders = workOrders.filter(w =>
    myPropertyIds.has(w.property_id) &&
    w.status !== 'completed' &&
    w.status !== 'cancelled'
  )
  const allPropertyWorkOrders = workOrders
    .filter(w => myPropertyIds.has(w.property_id))
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())

  return (
    <div className="max-w-5xl mx-auto p-6">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">
          {owner ? `${owner.first_name} ${owner.last_name}'s Portfolio` : `Owner Portfolio`}
        </h1>
        <p className="text-sm text-slate-500 mt-0.5">
          {myProperties.length} propert{myProperties.length !== 1 ? 'ies' : 'y'} · {myUnits.length} total units
        </p>
      </div>

      {/* KPI chips */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
        <KpiChip icon={Home} label="Occupancy" value={`${occupancyRate}%`} sub={`${occupiedCount}/${myUnits.length} units`} color="text-navy-800" />
        <KpiChip icon={DollarSign} label="Net Income" value={`$${netIncome.toLocaleString()}`} sub="This period" color={netIncome >= 0 ? 'text-green-600' : 'text-red-600'} />
        <KpiChip icon={TrendingUp} label="Collected" value={`$${totalCollected.toLocaleString()}`} sub={`of $${totalCharged.toLocaleString()} charged`} color="text-blue-600" />
        <KpiChip icon={Wrench} label="Open WOs" value={openWorkOrders.length} sub="Needs attention" color="text-amber-600" />
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 mb-6 overflow-x-auto">
        {TABS.map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={cn(
              'px-5 py-3 text-sm font-medium whitespace-nowrap border-b-2 transition-colors',
              activeTab === tab
                ? 'border-navy-700 text-navy-800'
                : 'border-transparent text-slate-500 hover:text-slate-700'
            )}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* ── MY PROPERTIES ── */}
      {activeTab === 'My Properties' && (
        <div className="space-y-4">
          {myProperties.map(prop => {
            const propUnits = units.filter(u => u.property_id === prop.id)
            const occ = propUnits.filter(u => u.status === 'occupied').length
            const vac = propUnits.filter(u => u.status === 'vacant').length
            const notice = propUnits.filter(u => u.status === 'notice').length
            const maint = propUnits.filter(u => u.status === 'maintenance').length
            const rate = propUnits.length > 0 ? Math.round((occ / propUnits.length) * 100) : 0
            const monthlyRent = propUnits.filter(u => u.status === 'occupied').reduce((s, u) => s + u.rent_amount, 0)

            return (
              <div key={prop.id} className="bg-white rounded-xl border border-slate-200 p-5">
                <div className="flex items-start justify-between gap-4 mb-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <Building2 className="w-4 h-4 text-navy-700" />
                      <h3 className="font-semibold text-slate-800">{prop.name}</h3>
                      <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 text-slate-500 capitalize">{prop.type}</span>
                    </div>
                    <p className="text-sm text-slate-400 mt-0.5">{prop.address}, {prop.city}, {prop.state} {prop.zip}</p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="text-lg font-bold text-green-600">${monthlyRent.toLocaleString()}</p>
                    <p className="text-xs text-slate-400">monthly income</p>
                  </div>
                </div>

                {/* Unit stats */}
                <div className="flex items-center gap-4 flex-wrap">
                  <div className="flex items-center gap-1.5">
                    <div className={`w-2.5 h-2.5 rounded-full ${UNIT_STATUS_COLOR.occupied}`} />
                    <span className="text-xs text-slate-600">{occ} Occupied</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <div className={`w-2.5 h-2.5 rounded-full ${UNIT_STATUS_COLOR.vacant}`} />
                    <span className="text-xs text-slate-600">{vac} Vacant</span>
                  </div>
                  {notice > 0 && (
                    <div className="flex items-center gap-1.5">
                      <div className={`w-2.5 h-2.5 rounded-full ${UNIT_STATUS_COLOR.notice}`} />
                      <span className="text-xs text-slate-600">{notice} Notice</span>
                    </div>
                  )}
                  {maint > 0 && (
                    <div className="flex items-center gap-1.5">
                      <div className={`w-2.5 h-2.5 rounded-full ${UNIT_STATUS_COLOR.maintenance}`} />
                      <span className="text-xs text-slate-600">{maint} Maintenance</span>
                    </div>
                  )}
                  <div className="ml-auto">
                    <span className={cn(
                      'text-xs font-semibold px-2 py-0.5 rounded-full',
                      rate >= 80 ? 'bg-green-100 text-green-700' : rate >= 60 ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-700'
                    )}>{rate}% occupied</span>
                  </div>
                </div>

                {/* Progress bar */}
                <div className="mt-3 h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-green-500 rounded-full transition-all"
                    style={{ width: `${rate}%` }}
                  />
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* ── FINANCIALS ── */}
      {activeTab === 'Financials' && (
        <div className="space-y-5">
          {/* Summary cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { label: 'Rent Charged', value: totalCharged, color: 'text-navy-800' },
              { label: 'Collected', value: totalCollected, color: 'text-green-600' },
              { label: 'Expenses', value: totalExpenses, color: 'text-red-500' },
              { label: 'Net Income', value: netIncome, color: netIncome >= 0 ? 'text-green-600' : 'text-red-500' },
            ].map(item => (
              <div key={item.label} className="bg-white rounded-xl border border-slate-200 p-4">
                <p className="text-xs text-slate-400 font-medium mb-1">{item.label}</p>
                <p className={`text-xl font-bold ${item.color}`}>${item.value.toLocaleString()}</p>
              </div>
            ))}
          </div>

          {/* Expense breakdown per property */}
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
            <div className="px-5 py-3 border-b border-slate-100">
              <h3 className="text-sm font-semibold text-slate-700">Expense Breakdown</h3>
            </div>
            {myExpenses.length === 0 ? (
              <p className="p-5 text-sm text-slate-400">No expenses recorded for your properties.</p>
            ) : (
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-100">
                    <th className="text-left px-5 py-3 text-xs font-semibold text-slate-400 uppercase">Property</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-slate-400 uppercase">Category</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-slate-400 uppercase">Description</th>
                    <th className="text-right px-5 py-3 text-xs font-semibold text-slate-400 uppercase">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {myExpenses.map(exp => {
                    const prop = properties.find(p => p.id === exp.property_id)
                    return (
                      <tr key={exp.id} className="hover:bg-slate-50">
                        <td className="px-5 py-3 text-slate-600">{prop?.name ?? '—'}</td>
                        <td className="px-4 py-3">
                          <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 capitalize">{exp.category}</span>
                        </td>
                        <td className="px-4 py-3 text-slate-500 text-xs">{exp.description}</td>
                        <td className="px-5 py-3 text-right font-semibold text-red-600">${exp.amount.toLocaleString()}</td>
                      </tr>
                    )
                  })}
                  <tr className="border-t border-slate-200 bg-slate-50">
                    <td colSpan={3} className="px-5 py-3 font-semibold text-slate-700">Total Expenses</td>
                    <td className="px-5 py-3 text-right font-bold text-red-600">${totalExpenses.toLocaleString()}</td>
                  </tr>
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {/* ── WORK ORDERS ── */}
      {activeTab === 'Work Orders' && (
        <div className="space-y-4">
          {openWorkOrders.length > 0 && (
            <div className="flex items-center gap-2 p-3 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-700">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              {openWorkOrders.length} open work order{openWorkOrders.length !== 1 ? 's' : ''} requiring attention
            </div>
          )}

          {allPropertyWorkOrders.length === 0 ? (
            <div className="bg-white rounded-xl border border-slate-200 py-14 text-center text-slate-400">
              <Wrench className="w-7 h-7 mx-auto mb-2 opacity-30" />
              <p className="text-sm">No work orders for your properties</p>
            </div>
          ) : (
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-100">
                    <th className="text-left px-5 py-3 text-xs font-semibold text-slate-400 uppercase">Title</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-slate-400 uppercase">Property</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-slate-400 uppercase">Priority</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-slate-400 uppercase">Status</th>
                    <th className="text-left px-5 py-3 text-xs font-semibold text-slate-400 uppercase">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {allPropertyWorkOrders.map(wo => {
                    const prop = properties.find(p => p.id === wo.property_id)
                    return (
                      <tr key={wo.id} className={cn('hover:bg-slate-50', wo.priority === 'emergency' && wo.status !== 'completed' && wo.status !== 'cancelled' ? 'bg-red-50/40' : '')}>
                        <td className="px-5 py-3 font-medium text-slate-800">{wo.title}</td>
                        <td className="px-4 py-3 text-slate-500 text-xs">{prop?.name ?? '—'}</td>
                        <td className="px-4 py-3">
                          <span className={`text-xs px-2 py-0.5 rounded-full font-medium capitalize ${WO_PRIORITY_BADGE[wo.priority]}`}>
                            {wo.priority}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <span className={`text-xs px-2 py-0.5 rounded-full font-medium capitalize ${WO_STATUS_BADGE[wo.status]}`}>
                            {wo.status.replace('_', ' ')}
                          </span>
                        </td>
                        <td className="px-5 py-3 text-xs text-slate-400">{new Date(wo.created_at).toLocaleDateString()}</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
