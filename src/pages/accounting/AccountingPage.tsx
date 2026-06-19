import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  DollarSign,
  TrendingUp,
  TrendingDown,
  AlertCircle,
  Plus,
  Trash2,
  Receipt,
  CreditCard,
  BarChart2,
  Wallet,
} from 'lucide-react'
import { useAccountingStore } from '@/store/accountingStore'
import { useLeasingStore } from '@/store/leasingStore'
import { usePropertyStore } from '@/store/propertyStore'
import { usePeopleStore } from '@/store/peopleStore'
import { Button } from '@/components/ui/Button'
import { ChargeModal } from '@/components/accounting/ChargeModal'
import { PaymentModal } from '@/components/accounting/PaymentModal'
import { ExpenseModal } from '@/components/accounting/ExpenseModal'
import { formatCurrency, formatDate, cn } from '@/lib/utils'
import type { ChargeType, PaymentStatus, ExpenseCategory } from '@/types'

type Tab = 'rentroll' | 'charges' | 'payments' | 'expenses'

const CHARGE_TYPE_LABEL: Record<ChargeType, string> = {
  rent: 'Rent', deposit: 'Deposit', late_fee: 'Late Fee', utility: 'Utility', misc: 'Misc',
}

const PAYMENT_STATUS_BADGE: Record<PaymentStatus, string> = {
  paid: 'bg-green-100 text-green-700',
  partial: 'bg-amber-100 text-amber-700',
  late: 'bg-red-100 text-red-700',
  unpaid: 'bg-slate-100 text-slate-600',
}

const EXPENSE_CATEGORY_LABEL: Record<ExpenseCategory, string> = {
  maintenance: 'Maintenance', utilities: 'Utilities', insurance: 'Insurance',
  taxes: 'Taxes', landscaping: 'Landscaping', cleaning: 'Cleaning',
  management_fee: 'Mgmt Fee', supplies: 'Supplies', other: 'Other',
}

const EXPENSE_CATEGORY_COLOR: Record<ExpenseCategory, string> = {
  maintenance: 'bg-blue-100 text-blue-700',
  utilities: 'bg-yellow-100 text-yellow-700',
  insurance: 'bg-violet-100 text-violet-700',
  taxes: 'bg-red-100 text-red-700',
  landscaping: 'bg-green-100 text-green-700',
  cleaning: 'bg-cyan-100 text-cyan-700',
  management_fee: 'bg-navy-100 text-navy-700',
  supplies: 'bg-orange-100 text-orange-700',
  other: 'bg-slate-100 text-slate-600',
}

export default function AccountingPage() {
  const [activeTab, setActiveTab] = useState<Tab>('rentroll')
  const [chargeOpen, setChargeOpen] = useState(false)
  const [paymentOpen, setPaymentOpen] = useState(false)
  const [expenseOpen, setExpenseOpen] = useState(false)

  const {
    charges, payments, expenses,
    deleteCharge, deletePayment, deleteExpense,
    getPaymentsByCharge, getMonthlyRentSummary, ensureSeeded,
  } = useAccountingStore()
  const { leases, ensureSeeded: seedLeasing } = useLeasingStore()
  const { properties, units, ensureSeeded: seedProps } = usePropertyStore()
  const { tenants, vendors, ensureSeeded: seedPeople } = usePeopleStore()

  useEffect(() => {
    ensureSeeded(); seedLeasing(); seedProps(); seedPeople()
  }, [ensureSeeded, seedLeasing, seedProps, seedPeople])

  const summary = getMonthlyRentSummary()
  const totalExpenses = expenses.reduce((s, e) => s + e.amount, 0)
  const netIncome = summary.totalCollected - totalExpenses

  function getTenantName(tenantId: string) {
    const t = tenants.find((t) => t.id === tenantId)
    return t ? `${t.first_name} ${t.last_name}` : '—'
  }

  function getPropertyName(propertyId: string) {
    return properties.find((p) => p.id === propertyId)?.name ?? '—'
  }

  function getVendorName(vendorId?: string) {
    if (!vendorId) return '—'
    return vendors.find((v) => v.id === vendorId)?.company_name ?? '—'
  }

  // ── Rent Roll data ─────────────────────────────────────────────────────────
  const rentRollRows = leases
    .filter((l) => l.status === 'active')
    .map((lease) => {
      const tenant = tenants.find((t) => t.id === lease.tenant_id)
      const unit = units.find((u) => u.id === lease.unit_id)
      const property = properties.find((p) => p.id === lease.property_id)
      const rentCharge = charges.find(
        (c) => c.lease_id === lease.id && c.type === 'rent'
      )
      const paid = rentCharge
        ? getPaymentsByCharge(rentCharge.id).reduce((s, p) => s + p.amount, 0)
        : 0
      const charged = rentCharge?.amount ?? lease.monthly_rent
      const balance = charged - paid
      const status: PaymentStatus = rentCharge?.payment_status ?? 'unpaid'
      return { lease, tenant, unit, property, charged, paid, balance, status }
    })

  // Group rent roll by property
  const rentRollByProperty = properties
    .map((prop) => ({
      property: prop,
      rows: rentRollRows.filter((r) => r.lease.property_id === prop.id),
    }))
    .filter((g) => g.rows.length > 0)

  const TABS: Array<{ key: Tab; label: string; icon: React.ReactNode; count?: number }> = [
    { key: 'rentroll', label: 'Rent Roll', icon: <BarChart2 className="h-4 w-4" /> },
    { key: 'charges', label: 'Charges', icon: <Receipt className="h-4 w-4" />, count: charges.length },
    { key: 'payments', label: 'Payments', icon: <CreditCard className="h-4 w-4" />, count: payments.length },
    { key: 'expenses', label: 'Expenses', icon: <Wallet className="h-4 w-4" />, count: expenses.length },
  ]

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Accounting</h1>
          <p className="text-sm text-slate-500 mt-0.5">June 2026 · Manual ledger</p>
        </div>
        <div className="flex gap-2">
          {activeTab === 'charges' && (
            <Button onClick={() => setChargeOpen(true)}><Plus className="h-4 w-4" />Add Charge</Button>
          )}
          {activeTab === 'payments' && (
            <Button onClick={() => setPaymentOpen(true)}><Plus className="h-4 w-4" />Log Payment</Button>
          )}
          {activeTab === 'expenses' && (
            <Button onClick={() => setExpenseOpen(true)}><Plus className="h-4 w-4" />Add Expense</Button>
          )}
        </div>
      </div>

      {/* KPI chips */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        {[
          { label: 'Rent Charged', value: formatCurrency(summary.totalCharged), icon: <DollarSign className="h-5 w-5" />, color: 'text-navy-700' },
          { label: 'Collected', value: formatCurrency(summary.totalCollected), icon: <TrendingUp className="h-5 w-5" />, color: 'text-green-600' },
          { label: 'Outstanding', value: formatCurrency(summary.totalOutstanding), icon: <AlertCircle className="h-5 w-5" />, color: summary.totalOutstanding > 0 ? 'text-red-500' : 'text-slate-400' },
          { label: 'Collection Rate', value: `${summary.collectionRate}%`, icon: <TrendingDown className="h-5 w-5" />, color: summary.collectionRate >= 90 ? 'text-green-600' : 'text-amber-500' },
        ].map((s) => (
          <div key={s.label} className="bg-white border border-slate-200 rounded-xl p-4 flex items-center gap-3">
            <div className={`${s.color} opacity-70`}>{s.icon}</div>
            <div>
              <div className={`text-xl font-bold ${s.color}`}>{s.value}</div>
              <div className="text-xs text-slate-500">{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Tab nav */}
      <div className="flex gap-1 mb-4 bg-slate-100 rounded-xl p-1 w-fit">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={cn(
              'flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors',
              activeTab === tab.key
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-500 hover:text-slate-700'
            )}
          >
            {tab.icon}
            {tab.label}
            {tab.count !== undefined && (
              <span className={cn('text-xs px-1.5 py-0.5 rounded-full', activeTab === tab.key ? 'bg-slate-100 text-slate-600' : 'bg-white text-slate-500')}>
                {tab.count}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* ── RENT ROLL TAB ── */}
      {activeTab === 'rentroll' && (
        <div className="space-y-4">
          {rentRollByProperty.map(({ property, rows }) => {
            const propCharged = rows.reduce((s, r) => s + r.charged, 0)
            const propPaid = rows.reduce((s, r) => s + r.paid, 0)
            return (
              <div key={property.id} className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                <div className="flex items-center justify-between px-4 py-3 bg-slate-50 border-b border-slate-200">
                  <Link to={`/app/rentals/${property.id}`} className="font-semibold text-navy-800 hover:underline text-sm">
                    {property.name}
                  </Link>
                  <div className="flex gap-4 text-xs text-slate-500">
                    <span>Charged: <strong className="text-slate-700">{formatCurrency(propCharged)}</strong></span>
                    <span>Collected: <strong className="text-green-600">{formatCurrency(propPaid)}</strong></span>
                    <span>Outstanding: <strong className={propCharged - propPaid > 0 ? 'text-red-500' : 'text-slate-400'}>{formatCurrency(propCharged - propPaid)}</strong></span>
                  </div>
                </div>
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-xs font-medium text-slate-500 uppercase tracking-wider border-b border-slate-100">
                      <th className="px-4 py-2 text-left">Unit</th>
                      <th className="px-4 py-2 text-left">Tenant</th>
                      <th className="px-4 py-2 text-right">Charged</th>
                      <th className="px-4 py-2 text-right">Paid</th>
                      <th className="px-4 py-2 text-right">Balance</th>
                      <th className="px-4 py-2 text-left">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((row) => (
                      <tr key={row.lease.id} className="border-b border-slate-50 hover:bg-slate-50">
                        <td className="px-4 py-2.5 font-medium text-slate-700">
                          {row.unit?.unit_number ?? '—'}
                        </td>
                        <td className="px-4 py-2.5">
                          {row.tenant ? (
                            <Link to={`/app/tenants/${row.tenant.id}`} className="text-navy-700 hover:underline">
                              {row.tenant.first_name} {row.tenant.last_name}
                            </Link>
                          ) : '—'}
                        </td>
                        <td className="px-4 py-2.5 text-right text-slate-600">{formatCurrency(row.charged)}</td>
                        <td className="px-4 py-2.5 text-right text-green-600 font-medium">{formatCurrency(row.paid)}</td>
                        <td className="px-4 py-2.5 text-right font-semibold">
                          <span className={row.balance > 0 ? 'text-red-500' : 'text-slate-400'}>
                            {formatCurrency(row.balance)}
                          </span>
                        </td>
                        <td className="px-4 py-2.5">
                          <span className={cn('inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium capitalize', PAYMENT_STATUS_BADGE[row.status])}>
                            {row.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )
          })}
        </div>
      )}

      {/* ── CHARGES TAB ── */}
      {activeTab === 'charges' && (
        <div className="bg-white border border-slate-200 rounded-xl">
          {charges.length === 0 ? (
            <div className="text-center py-16 text-slate-400">
              <Receipt className="h-10 w-10 mx-auto mb-3 opacity-30" />
              <p>No charges yet</p>
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="text-xs font-medium text-slate-500 uppercase tracking-wider border-b border-slate-100">
                  <th className="px-4 py-3 text-left">Tenant</th>
                  <th className="px-4 py-3 text-left">Type</th>
                  <th className="px-4 py-3 text-left">Description</th>
                  <th className="px-4 py-3 text-right">Amount</th>
                  <th className="px-4 py-3 text-left">Due</th>
                  <th className="px-4 py-3 text-left">Status</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody>
                {charges.map((charge) => (
                  <tr key={charge.id} className="border-b border-slate-50 hover:bg-slate-50">
                    <td className="px-4 py-3 font-medium text-slate-800">{getTenantName(charge.tenant_id)}</td>
                    <td className="px-4 py-3 text-slate-600">{CHARGE_TYPE_LABEL[charge.type]}</td>
                    <td className="px-4 py-3 text-slate-500 max-w-xs truncate">{charge.description ?? '—'}</td>
                    <td className="px-4 py-3 text-right font-semibold text-slate-800">{formatCurrency(charge.amount)}</td>
                    <td className="px-4 py-3 text-slate-500">{formatDate(charge.due_date)}</td>
                    <td className="px-4 py-3">
                      <span className={cn('inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium capitalize', PAYMENT_STATUS_BADGE[charge.payment_status])}>
                        {charge.payment_status.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => deleteCharge(charge.id)}
                        className="text-slate-300 hover:text-red-500 transition-colors"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* ── PAYMENTS TAB ── */}
      {activeTab === 'payments' && (
        <div className="bg-white border border-slate-200 rounded-xl">
          {payments.length === 0 ? (
            <div className="text-center py-16 text-slate-400">
              <CreditCard className="h-10 w-10 mx-auto mb-3 opacity-30" />
              <p>No payments logged yet</p>
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="text-xs font-medium text-slate-500 uppercase tracking-wider border-b border-slate-100">
                  <th className="px-4 py-3 text-left">Tenant</th>
                  <th className="px-4 py-3 text-right">Amount</th>
                  <th className="px-4 py-3 text-left">Date</th>
                  <th className="px-4 py-3 text-left">Method</th>
                  <th className="px-4 py-3 text-left">Notes</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody>
                {[...payments]
                  .sort((a, b) => new Date(b.payment_date).getTime() - new Date(a.payment_date).getTime())
                  .map((payment) => (
                  <tr key={payment.id} className="border-b border-slate-50 hover:bg-slate-50">
                    <td className="px-4 py-3 font-medium text-slate-800">{getTenantName(payment.tenant_id)}</td>
                    <td className="px-4 py-3 text-right font-semibold text-green-600">{formatCurrency(payment.amount)}</td>
                    <td className="px-4 py-3 text-slate-500">{formatDate(payment.payment_date)}</td>
                    <td className="px-4 py-3 text-slate-600 capitalize">{payment.method.replace('_', ' ')}</td>
                    <td className="px-4 py-3 text-slate-400 max-w-xs truncate">{payment.notes ?? '—'}</td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => deletePayment(payment.id)}
                        className="text-slate-300 hover:text-red-500 transition-colors"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* ── EXPENSES TAB ── */}
      {activeTab === 'expenses' && (
        <div className="space-y-4">
          {/* Summary chips */}
          <div className="grid grid-cols-3 gap-4">
            {[
              { label: 'Total Expenses', value: formatCurrency(totalExpenses), color: 'text-red-500' },
              { label: 'Net Income', value: formatCurrency(netIncome), color: netIncome >= 0 ? 'text-green-600' : 'text-red-500' },
              { label: 'Expense Items', value: String(expenses.length), color: 'text-slate-700' },
            ].map((s) => (
              <div key={s.label} className="bg-white border border-slate-200 rounded-xl p-4">
                <div className={`text-xl font-bold ${s.color}`}>{s.value}</div>
                <div className="text-xs text-slate-500 mt-0.5">{s.label}</div>
              </div>
            ))}
          </div>

          <div className="bg-white border border-slate-200 rounded-xl">
            {expenses.length === 0 ? (
              <div className="text-center py-16 text-slate-400">
                <Wallet className="h-10 w-10 mx-auto mb-3 opacity-30" />
                <p>No expenses recorded yet</p>
              </div>
            ) : (
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-xs font-medium text-slate-500 uppercase tracking-wider border-b border-slate-100">
                    <th className="px-4 py-3 text-left">Property</th>
                    <th className="px-4 py-3 text-left">Category</th>
                    <th className="px-4 py-3 text-left">Vendor</th>
                    <th className="px-4 py-3 text-left">Description</th>
                    <th className="px-4 py-3 text-right">Amount</th>
                    <th className="px-4 py-3 text-left">Date</th>
                    <th className="px-4 py-3" />
                  </tr>
                </thead>
                <tbody>
                  {[...expenses]
                    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                    .map((exp) => (
                    <tr key={exp.id} className="border-b border-slate-50 hover:bg-slate-50">
                      <td className="px-4 py-3">
                        <Link to={`/app/rentals/${exp.property_id}`} className="text-navy-700 hover:underline text-sm">
                          {getPropertyName(exp.property_id)}
                        </Link>
                      </td>
                      <td className="px-4 py-3">
                        <span className={cn('inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium', EXPENSE_CATEGORY_COLOR[exp.category])}>
                          {EXPENSE_CATEGORY_LABEL[exp.category]}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-slate-500 text-xs">{getVendorName(exp.vendor_id)}</td>
                      <td className="px-4 py-3 text-slate-600 max-w-xs truncate text-xs">{exp.description ?? '—'}</td>
                      <td className="px-4 py-3 text-right font-semibold text-red-500">{formatCurrency(exp.amount)}</td>
                      <td className="px-4 py-3 text-slate-500 text-xs">{formatDate(exp.date)}</td>
                      <td className="px-4 py-3">
                        <button
                          onClick={() => deleteExpense(exp.id)}
                          className="text-slate-300 hover:text-red-500 transition-colors"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      <ChargeModal open={chargeOpen} onClose={() => setChargeOpen(false)} />
      <PaymentModal open={paymentOpen} onClose={() => setPaymentOpen(false)} />
      <ExpenseModal open={expenseOpen} onClose={() => setExpenseOpen(false)} />
    </div>
  )
}
