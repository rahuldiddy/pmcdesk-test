import { useEffect } from 'react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from 'recharts'
import { TrendingUp, Home, DollarSign, Wrench } from 'lucide-react'
import { usePropertyStore } from '@/store/propertyStore'
import { useLeasingStore } from '@/store/leasingStore'
import { useAccountingStore } from '@/store/accountingStore'
import { useMaintenanceStore } from '@/store/maintenanceStore'

const NAVY = '#1E3A5F'
const COLORS = ['#1E3A5F', '#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6']

const WO_STATUS_COLORS: Record<string, string> = {
  new: '#94A3B8',
  assigned: '#3B82F6',
  in_progress: '#6366F1',
  waiting: '#F59E0B',
  completed: '#10B981',
  cancelled: '#EF4444',
}

const WO_STATUS_LABELS: Record<string, string> = {
  new: 'New',
  assigned: 'Assigned',
  in_progress: 'In Progress',
  waiting: 'Waiting',
  completed: 'Completed',
  cancelled: 'Cancelled',
}

const LEASE_STATUS_COLORS: Record<string, string> = {
  active: '#10B981',
  expired: '#94A3B8',
  terminated: '#EF4444',
  upcoming: '#3B82F6',
}

function StatChip({ icon: Icon, label, value, color }: { icon: React.ElementType; label: string; value: string | number; color: string }) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5">
      <div className="flex items-center gap-2 mb-1">
        <Icon className={`w-4 h-4 ${color}`} />
        <span className="text-xs text-slate-500 font-medium">{label}</span>
      </div>
      <p className={`text-2xl font-bold ${color}`}>{value}</p>
    </div>
  )
}

export default function AnalyticsPage() {
  const { properties, units, ensureSeeded: seedProps } = usePropertyStore()
  const { leases, ensureSeeded: seedLeasing } = useLeasingStore()
  const { charges, payments, expenses, ensureSeeded: seedAccounting } = useAccountingStore()
  const { workOrders, ensureSeeded: seedMaint } = useMaintenanceStore()

  useEffect(() => {
    seedProps()
    seedLeasing()
    seedAccounting()
    seedMaint()
  }, [seedProps, seedLeasing, seedAccounting, seedMaint])

  // Occupancy by property
  const occupancyData = properties.map(p => {
    const propUnits = units.filter(u => u.property_id === p.id)
    const occupied = propUnits.filter(u => u.status === 'occupied').length
    const rate = propUnits.length > 0 ? Math.round((occupied / propUnits.length) * 100) : 0
    return { name: p.name.replace(' Apartments', '').replace(' Townhomes', '').replace(' Condos', '').replace(' Lofts', '').replace(' Manor', '').replace(' Center', ''), rate, units: propUnits.length, occupied }
  })

  // Portfolio stats
  const totalUnits = units.length
  const occupiedUnits = units.filter(u => u.status === 'occupied').length
  const portfolioOccupancy = Math.round((occupiedUnits / totalUnits) * 100)

  const totalCharged = charges.reduce((s, c) => s + c.amount, 0)
  const totalCollected = payments.reduce((s, p) => s + p.amount, 0)
  const totalExpenses = expenses.reduce((s, e) => s + e.amount, 0)
  const collectionRate = totalCharged > 0 ? Math.round((totalCollected / totalCharged) * 100) : 0

  const openWO = workOrders.filter(w => w.status !== 'completed' && w.status !== 'cancelled').length

  // Work order by status
  const woStatusGroups: Record<string, number> = {}
  workOrders.forEach(w => {
    woStatusGroups[w.status] = (woStatusGroups[w.status] ?? 0) + 1
  })
  const woStatusData = Object.entries(woStatusGroups)
    .map(([status, count]) => ({ name: WO_STATUS_LABELS[status] ?? status, value: count, status }))
    .filter(d => d.value > 0)

  // Lease status distribution
  const leaseStatusGroups: Record<string, number> = {}
  leases.forEach(l => {
    leaseStatusGroups[l.status] = (leaseStatusGroups[l.status] ?? 0) + 1
  })
  const leaseStatusData = Object.entries(leaseStatusGroups)
    .map(([status, count]) => ({ name: status.charAt(0).toUpperCase() + status.slice(1), value: count, status }))

  // Financials bar data
  const financialsData = [
    { name: 'Rent Charged', amount: totalCharged, fill: NAVY },
    { name: 'Collected', amount: totalCollected, fill: '#10B981' },
    { name: 'Expenses', amount: totalExpenses, fill: '#EF4444' },
    { name: 'Net Income', amount: totalCollected - totalExpenses, fill: '#3B82F6' },
  ]

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Analytics Hub</h1>
        <p className="text-sm text-slate-500 mt-0.5">Portfolio performance at a glance</p>
      </div>

      {/* Top KPI chips */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
        <StatChip icon={Home} label="Portfolio Occupancy" value={`${portfolioOccupancy}%`} color="text-navy-800" />
        <StatChip icon={DollarSign} label="Monthly Collected" value={`$${totalCollected.toLocaleString()}`} color="text-green-600" />
        <StatChip icon={TrendingUp} label="Collection Rate" value={`${collectionRate}%`} color="text-blue-600" />
        <StatChip icon={Wrench} label="Open Work Orders" value={openWO} color="text-amber-600" />
      </div>

      {/* Charts grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

        {/* Occupancy by Property */}
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <h3 className="text-sm font-semibold text-slate-700 mb-4">Occupancy by Property</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={occupancyData} layout="vertical" margin={{ left: 8, right: 24, top: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#F1F5F9" />
              <XAxis type="number" domain={[0, 100]} tickFormatter={v => `${v}%`} tick={{ fontSize: 11, fill: '#94A3B8' }} />
              <YAxis type="category" dataKey="name" width={90} tick={{ fontSize: 11, fill: '#64748B' }} />
              <Tooltip
                formatter={(value: unknown) => [`${value}%`, 'Occupancy']}
                contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #E2E8F0' }}
              />
              <Bar dataKey="rate" fill={NAVY} radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Financial Overview */}
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <h3 className="text-sm font-semibold text-slate-700 mb-4">Financial Overview</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={financialsData} margin={{ left: 8, right: 8, top: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748B' }} />
              <YAxis tickFormatter={v => `$${(v / 1000).toFixed(0)}k`} tick={{ fontSize: 11, fill: '#94A3B8' }} />
              <Tooltip
                formatter={(value: unknown) => [`$${Number(value).toLocaleString()}`, '']}
                contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #E2E8F0' }}
              />
              <Bar dataKey="amount" radius={[4, 4, 0, 0]}>
                {financialsData.map((entry, index) => (
                  <Cell key={index} fill={entry.fill} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Work Order Status */}
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <h3 className="text-sm font-semibold text-slate-700 mb-4">Work Orders by Status</h3>
          <div className="flex items-center">
            <ResponsiveContainer width="55%" height={200}>
              <PieChart>
                <Pie
                  data={woStatusData}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={85}
                  paddingAngle={2}
                  dataKey="value"
                >
                  {woStatusData.map((entry, index) => (
                    <Cell key={index} fill={WO_STATUS_COLORS[entry.status] ?? COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #E2E8F0' }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex-1 space-y-2">
              {woStatusData.map((entry, i) => (
                <div key={i} className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: WO_STATUS_COLORS[entry.status] ?? COLORS[i % COLORS.length] }} />
                    <span className="text-slate-600">{entry.name}</span>
                  </div>
                  <span className="font-semibold text-slate-700">{entry.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Lease Status Distribution */}
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <h3 className="text-sm font-semibold text-slate-700 mb-4">Lease Status Distribution</h3>
          <div className="flex items-center">
            <ResponsiveContainer width="55%" height={200}>
              <PieChart>
                <Pie
                  data={leaseStatusData}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={85}
                  paddingAngle={2}
                  dataKey="value"
                >
                  {leaseStatusData.map((entry, index) => (
                    <Cell key={index} fill={LEASE_STATUS_COLORS[entry.status] ?? COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #E2E8F0' }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex-1 space-y-2">
              {leaseStatusData.map((entry, i) => (
                <div key={i} className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: LEASE_STATUS_COLORS[entry.status] ?? COLORS[i % COLORS.length] }} />
                    <span className="text-slate-600">{entry.name}</span>
                  </div>
                  <span className="font-semibold text-slate-700">{entry.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>
    </div>
  )
}
