import { useEffect, useState } from 'react'
import {
  Home, FileText, Wrench, CreditCard, CheckCircle2,
  Clock, AlertCircle, XCircle, ChevronRight, File,
} from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { usePropertyStore } from '@/store/propertyStore'
import { useLeasingStore } from '@/store/leasingStore'
import { useAccountingStore } from '@/store/accountingStore'
import { useMaintenanceStore } from '@/store/maintenanceStore'
import { useFileStore } from '@/store/fileStore'
import { usePeopleStore } from '@/store/peopleStore'
import { cn } from '@/lib/utils'
import type { MaintenanceCategory, MaintenancePriority } from '@/types'

const TABS = ['Overview', 'Pay Rent', 'Maintenance', 'Documents'] as const
type Tab = typeof TABS[number]

const STATUS_BADGE: Record<string, { label: string; color: string; icon: React.ElementType }> = {
  new: { label: 'New', color: 'bg-slate-100 text-slate-600', icon: Clock },
  assigned: { label: 'Assigned', color: 'bg-blue-100 text-blue-700', icon: Clock },
  in_progress: { label: 'In Progress', color: 'bg-indigo-100 text-indigo-700', icon: Clock },
  waiting: { label: 'Waiting', color: 'bg-amber-100 text-amber-700', icon: Clock },
  completed: { label: 'Completed', color: 'bg-green-100 text-green-700', icon: CheckCircle2 },
  cancelled: { label: 'Cancelled', color: 'bg-red-100 text-red-600', icon: XCircle },
}

const PRIORITY_BADGE: Record<string, string> = {
  low: 'bg-slate-100 text-slate-500',
  medium: 'bg-amber-100 text-amber-700',
  high: 'bg-orange-100 text-orange-700',
  emergency: 'bg-red-100 text-red-700',
}

const PAYMENT_STATUS: Record<string, { label: string; color: string; icon: React.ElementType }> = {
  paid: { label: 'Paid', color: 'text-green-600', icon: CheckCircle2 },
  partial: { label: 'Partial', color: 'text-amber-600', icon: AlertCircle },
  late: { label: 'Late', color: 'text-red-600', icon: AlertCircle },
  unpaid: { label: 'Unpaid', color: 'text-red-600', icon: XCircle },
}

const CATEGORIES: { value: MaintenanceCategory; label: string }[] = [
  { value: 'plumbing', label: 'Plumbing' },
  { value: 'electrical', label: 'Electrical' },
  { value: 'hvac', label: 'HVAC' },
  { value: 'appliance', label: 'Appliance' },
  { value: 'structural', label: 'Structural' },
  { value: 'pest', label: 'Pest' },
  { value: 'cleaning', label: 'Cleaning' },
  { value: 'general', label: 'General' },
  { value: 'other', label: 'Other' },
]

export default function TenantPortalPage() {
  const { user } = useAuth()
  const tenantId = user?.linked_id ?? ''

  const { properties, units, ensureSeeded: seedProps } = usePropertyStore()
  const { leases, ensureSeeded: seedLeasing } = useLeasingStore()
  const { charges, ensureSeeded: seedAccounting } = useAccountingStore()
  const { workOrders, addWorkOrder, ensureSeeded: seedMaint } = useMaintenanceStore()
  const { files, ensureSeeded: seedFiles } = useFileStore()
  const { tenants, ensureSeeded: seedPeople } = usePeopleStore()

  const [activeTab, setActiveTab] = useState<Tab>('Overview')
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ title: '', category: 'general', description: '', priority: 'medium' })

  useEffect(() => {
    seedProps(); seedLeasing(); seedAccounting(); seedMaint(); seedFiles(); seedPeople()
  }, [seedProps, seedLeasing, seedAccounting, seedMaint, seedFiles, seedPeople])

  const tenant = tenants.find(t => t.id === tenantId)
  const lease = leases.find(l => l.tenant_id === tenantId && l.status === 'active')
  const unit = units.find(u => u.id === lease?.unit_id)
  const property = properties.find(p => p.id === lease?.property_id)

  const myCharges = charges.filter(c => c.tenant_id === tenantId)
  const myWorkOrders = workOrders
    .filter(w => w.unit_id === unit?.id || w.reported_by?.includes(user?.full_name ?? '__none__'))
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
  const myFiles = files.filter(f =>
    (f.linked_type === 'tenant' && f.linked_id === tenantId) ||
    (f.linked_type === 'lease' && f.linked_id === lease?.id)
  )

  const unpaidBalance = myCharges
    .filter(c => c.payment_status !== 'paid')
    .reduce((sum, c) => sum + c.amount, 0)

  const handleSubmit = () => {
    if (!form.title.trim() || !lease) return
    addWorkOrder({
      company_id: 'company-demo',
      property_id: lease.property_id,
      unit_id: lease.unit_id,
      title: form.title,
      description: form.description,
      category: form.category as MaintenanceCategory,
      priority: form.priority as MaintenancePriority,
      status: 'new',
      reported_by: user?.full_name ?? 'Tenant',
    })
    setForm({ title: '', category: 'general', description: '', priority: 'medium' })
    setShowForm(false)
  }

  const daysUntilEnd = lease
    ? Math.ceil((new Date(lease.end_date).getTime() - Date.now()) / 86400000)
    : null

  return (
    <div className="max-w-4xl mx-auto p-6">
      {/* Welcome header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">
          Welcome, {user?.full_name?.split(' ')[0]}
        </h1>
        {lease && unit && property ? (
          <div className="flex items-center gap-2 mt-1.5 flex-wrap">
            <Home className="w-4 h-4 text-slate-400" />
            <span className="text-slate-500 text-sm">Unit {unit.unit_number}</span>
            <span className="text-slate-300">·</span>
            <span className="text-slate-500 text-sm">{property.name}</span>
            <span className="text-slate-300">·</span>
            <span className="text-xs px-2 py-0.5 rounded-full bg-green-100 text-green-700 font-medium">Active Lease</span>
          </div>
        ) : (
          <p className="text-slate-400 text-sm mt-1">No active lease found.</p>
        )}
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

      {/* ── OVERVIEW ── */}
      {activeTab === 'Overview' && lease && unit && property && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Lease details */}
          <div className="bg-white rounded-xl border border-slate-200 p-5">
            <h3 className="text-sm font-semibold text-slate-700 mb-4">Lease Details</h3>
            <dl className="space-y-3 text-sm">
              <div className="flex justify-between">
                <dt className="text-slate-400">Property</dt>
                <dd className="text-slate-700 font-medium text-right">{property.name}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-400">Address</dt>
                <dd className="text-slate-700 text-right">{property.address}, {property.city} {property.state}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-400">Unit</dt>
                <dd className="text-slate-700 font-medium">
                  {unit.unit_number}
                  {unit.floor ? ` · Floor ${unit.floor}` : ''}
                  {' · '}{unit.bedrooms} bed · {unit.bathrooms} bath
                  {unit.sqft ? ` · ${unit.sqft} sqft` : ''}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-400">Lease Start</dt>
                <dd className="text-slate-700">{new Date(lease.start_date).toLocaleDateString()}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-400">Lease End</dt>
                <dd className={cn('font-medium', daysUntilEnd !== null && daysUntilEnd <= 60 ? 'text-amber-600' : 'text-slate-700')}>
                  {new Date(lease.end_date).toLocaleDateString()}
                  {daysUntilEnd !== null && daysUntilEnd <= 60 && (
                    <span className="ml-1 text-xs">({daysUntilEnd}d)</span>
                  )}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-400">Monthly Rent</dt>
                <dd className="text-slate-900 font-bold">${lease.monthly_rent.toLocaleString()}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-400">Security Deposit</dt>
                <dd className="text-slate-700">${lease.deposit_amount.toLocaleString()}</dd>
              </div>
            </dl>
          </div>

          {/* Payment status */}
          <div className="bg-white rounded-xl border border-slate-200 p-5">
            <h3 className="text-sm font-semibold text-slate-700 mb-4">Payment Summary</h3>
            {myCharges.length === 0 ? (
              <p className="text-slate-400 text-sm">No charges on record.</p>
            ) : (
              <div className="space-y-3">
                {myCharges.slice(0, 5).map(charge => {
                  const ps = PAYMENT_STATUS[charge.payment_status]
                  const Icon = ps.icon
                  return (
                    <div key={charge.id} className="flex items-center justify-between text-sm">
                      <div className="flex-1 min-w-0">
                        <p className="text-slate-700 truncate">{charge.description ?? charge.type}</p>
                        <p className="text-xs text-slate-400">{new Date(charge.due_date).toLocaleDateString()}</p>
                      </div>
                      <div className="flex items-center gap-2 ml-3">
                        <span className="font-medium text-slate-700">${charge.amount.toLocaleString()}</span>
                        <div className={`flex items-center gap-1 text-xs font-medium ${ps.color}`}>
                          <Icon className="w-3.5 h-3.5" />
                          {ps.label}
                        </div>
                      </div>
                    </div>
                  )
                })}
                <div className="pt-3 border-t border-slate-100 flex justify-between text-sm font-semibold">
                  <span className="text-slate-600">Outstanding Balance</span>
                  <span className={unpaidBalance > 0 ? 'text-red-600' : 'text-green-600'}>
                    {unpaidBalance > 0 ? `$${unpaidBalance.toLocaleString()}` : '$0 — All Paid'}
                  </span>
                </div>
              </div>
            )}
            <button
              onClick={() => setActiveTab('Pay Rent')}
              className="mt-4 w-full flex items-center justify-center gap-1.5 text-xs font-medium text-navy-700 hover:text-navy-900 py-2 border border-navy-200 rounded-lg hover:bg-navy-50 transition-colors"
            >
              View all charges <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Lease notes */}
          {lease.terms_notes && (
            <div className="md:col-span-2 bg-amber-50 border border-amber-200 rounded-xl p-4 text-sm text-amber-800">
              <p className="font-medium mb-1">Lease Notes</p>
              <p>{lease.terms_notes}</p>
            </div>
          )}
        </div>
      )}

      {/* ── PAY RENT ── */}
      {activeTab === 'Pay Rent' && (
        <div className="space-y-5">
          <div className="flex items-start gap-3 p-4 bg-amber-50 border border-amber-200 rounded-xl text-sm text-amber-800">
            <CreditCard className="w-5 h-5 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-medium">Online payments are coming soon</p>
              <p className="text-amber-700 mt-0.5">
                To pay by check, cash, or ACH, please contact your property manager directly.
                Payments can also be dropped off at the office.
              </p>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
            <div className="px-5 py-3 border-b border-slate-100">
              <h3 className="text-sm font-semibold text-slate-700">Your Charges</h3>
            </div>
            {myCharges.length === 0 ? (
              <p className="p-5 text-slate-400 text-sm">No charges on record.</p>
            ) : (
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-100">
                    <th className="text-left px-5 py-3 text-xs font-semibold text-slate-400 uppercase">Description</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-slate-400 uppercase">Due Date</th>
                    <th className="text-right px-4 py-3 text-xs font-semibold text-slate-400 uppercase">Amount</th>
                    <th className="text-right px-5 py-3 text-xs font-semibold text-slate-400 uppercase">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {myCharges.map(charge => {
                    const ps = PAYMENT_STATUS[charge.payment_status]
                    const Icon = ps.icon
                    return (
                      <tr key={charge.id} className={charge.payment_status !== 'paid' ? 'bg-red-50/30' : ''}>
                        <td className="px-5 py-3 font-medium text-slate-700">{charge.description ?? charge.type}</td>
                        <td className="px-4 py-3 text-slate-500">{new Date(charge.due_date).toLocaleDateString()}</td>
                        <td className="px-4 py-3 text-right font-semibold text-slate-800">${charge.amount.toLocaleString()}</td>
                        <td className="px-5 py-3">
                          <div className={`flex items-center justify-end gap-1 text-xs font-medium ${ps.color}`}>
                            <Icon className="w-3.5 h-3.5" />
                            {ps.label}
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {/* ── MAINTENANCE ── */}
      {activeTab === 'Maintenance' && (
        <div className="space-y-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">{myWorkOrders.length} request{myWorkOrders.length !== 1 ? 's' : ''} on record</p>
            {!showForm && (
              <button
                onClick={() => setShowForm(true)}
                className="px-4 py-2 bg-navy-800 text-white text-sm font-medium rounded-lg hover:bg-navy-700 transition-colors"
              >
                + Submit Request
              </button>
            )}
          </div>

          {/* Submit form */}
          {showForm && (
            <div className="bg-white rounded-xl border border-navy-200 p-5">
              <h3 className="text-sm font-semibold text-slate-700 mb-4">New Maintenance Request</h3>
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Issue Title *</label>
                  <input
                    value={form.title}
                    onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                    placeholder="Brief description of the issue"
                    className="w-full h-9 px-3 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-navy-500"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">Category</label>
                    <select
                      value={form.category}
                      onChange={e => setForm(f => ({ ...f, category: e.target.value }))}
                      className="w-full h-9 px-3 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-navy-500"
                    >
                      {CATEGORIES.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">Priority</label>
                    <select
                      value={form.priority}
                      onChange={e => setForm(f => ({ ...f, priority: e.target.value }))}
                      className="w-full h-9 px-3 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-navy-500"
                    >
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                      <option value="emergency">Emergency</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Description (optional)</label>
                  <textarea
                    value={form.description}
                    onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                    placeholder="Provide additional details about the issue..."
                    rows={3}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-navy-500 resize-none"
                  />
                </div>
                <div className="flex gap-2 justify-end pt-1">
                  <button
                    onClick={() => { setShowForm(false); setForm({ title: '', category: 'general', description: '', priority: 'medium' }) }}
                    className="px-4 py-2 text-sm text-slate-600 border border-slate-300 rounded-lg hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSubmit}
                    disabled={!form.title.trim()}
                    className="px-4 py-2 bg-navy-800 text-white text-sm font-medium rounded-lg hover:bg-navy-700 disabled:opacity-40 transition-colors"
                  >
                    Submit Request
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Work orders list */}
          <div className="space-y-3">
            {myWorkOrders.length === 0 ? (
              <div className="bg-white rounded-xl border border-slate-200 py-12 text-center text-slate-400">
                <Wrench className="w-7 h-7 mx-auto mb-2 opacity-30" />
                <p className="text-sm">No maintenance requests yet</p>
              </div>
            ) : myWorkOrders.map(wo => {
              const sb = STATUS_BADGE[wo.status]
              const SIcon = sb.icon
              return (
                <div key={wo.id} className="bg-white rounded-xl border border-slate-200 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-slate-800">{wo.title}</p>
                      {wo.description && <p className="text-sm text-slate-500 mt-0.5 line-clamp-2">{wo.description}</p>}
                      <p className="text-xs text-slate-400 mt-1">{new Date(wo.created_at).toLocaleDateString()}</p>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${PRIORITY_BADGE[wo.priority]}`}>
                        {wo.priority}
                      </span>
                      <span className={`flex items-center gap-1 text-xs px-2 py-0.5 rounded-full font-medium ${sb.color}`}>
                        <SIcon className="w-3 h-3" />
                        {sb.label}
                      </span>
                    </div>
                  </div>
                  {wo.notes && (
                    <p className="mt-2 text-xs text-slate-500 bg-slate-50 rounded-md px-3 py-2">{wo.notes}</p>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* ── DOCUMENTS ── */}
      {activeTab === 'Documents' && (
        <div className="space-y-4">
          {myFiles.length === 0 ? (
            <div className="bg-white rounded-xl border border-slate-200 py-16 text-center text-slate-400">
              <File className="w-7 h-7 mx-auto mb-2 opacity-30" />
              <p className="text-sm">No documents on file</p>
            </div>
          ) : myFiles.map(file => (
            <div key={file.id} className="bg-white rounded-xl border border-slate-200 p-4 flex items-center gap-4">
              <div className="w-9 h-9 rounded-lg bg-red-50 flex items-center justify-center flex-shrink-0">
                <FileText className="w-5 h-5 text-red-500" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-slate-800 text-sm truncate">{file.name}</p>
                <p className="text-xs text-slate-400 mt-0.5">
                  {file.category} · {file.size_kb >= 1024 ? `${(file.size_kb / 1024).toFixed(1)} MB` : `${file.size_kb} KB`}
                  {' · '}Uploaded {new Date(file.created_at).toLocaleDateString()}
                </p>
              </div>
              <span className="text-xs text-slate-300 italic flex-shrink-0">Stage 1 — metadata only</span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
