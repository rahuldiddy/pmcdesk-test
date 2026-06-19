import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Charge, Payment, Expense, PaymentStatus } from '@/types'
import { SEED_CHARGES, SEED_PAYMENTS, SEED_EXPENSES } from '@/data/seed'

function uid(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
}

interface AccountingStore {
  charges: Charge[]
  payments: Payment[]
  expenses: Expense[]
  _seeded: boolean

  ensureSeeded: () => void

  // Charge CRUD
  addCharge: (data: Omit<Charge, 'id' | 'created_at'>) => Charge
  updateCharge: (id: string, data: Partial<Charge>) => void
  deleteCharge: (id: string) => void

  // Payment CRUD
  addPayment: (data: Omit<Payment, 'id' | 'created_at'>) => Payment
  deletePayment: (id: string) => void

  // Expense CRUD
  addExpense: (data: Omit<Expense, 'id' | 'created_at'>) => Expense
  updateExpense: (id: string, data: Partial<Expense>) => void
  deleteExpense: (id: string) => void

  // Selectors
  getChargesByLease: (leaseId: string) => Charge[]
  getChargesByTenant: (tenantId: string) => Charge[]
  getPaymentsByCharge: (chargeId: string) => Payment[]
  getPaymentsByTenant: (tenantId: string) => Payment[]
  getExpensesByProperty: (propertyId: string) => Expense[]
  getMonthlyRentSummary: () => {
    totalCharged: number
    totalCollected: number
    totalOutstanding: number
    collectionRate: number
  }
}

export const useAccountingStore = create<AccountingStore>()(
  persist(
    (set, get) => ({
      charges: [],
      payments: [],
      expenses: [],
      _seeded: false,

      ensureSeeded: () => {
        if (get()._seeded) return
        set({ charges: SEED_CHARGES, payments: SEED_PAYMENTS, expenses: SEED_EXPENSES, _seeded: true })
      },

      addCharge: (data) => {
        const charge: Charge = { ...data, id: uid('charge'), created_at: new Date().toISOString() }
        set((s) => ({ charges: [...s.charges, charge] }))
        return charge
      },

      updateCharge: (id, data) => {
        set((s) => ({
          charges: s.charges.map((c) => (c.id === id ? { ...c, ...data } : c)),
        }))
      },

      deleteCharge: (id) => {
        set((s) => ({ charges: s.charges.filter((c) => c.id !== id) }))
      },

      addPayment: (data) => {
        const payment: Payment = { ...data, id: uid('pay'), created_at: new Date().toISOString() }
        set((s) => {
          // Auto-update the charge's payment_status
          const charge = s.charges.find((c) => c.id === data.charge_id)
          const existingPaid = s.payments
            .filter((p) => p.charge_id === data.charge_id)
            .reduce((sum, p) => sum + p.amount, 0)
          const totalPaid = existingPaid + data.amount

          let newStatus: PaymentStatus = 'partial'
          if (charge) {
            if (totalPaid >= charge.amount) newStatus = 'paid'
            else if (totalPaid === 0) newStatus = 'unpaid'
          }

          return {
            payments: [...s.payments, payment],
            charges: charge
              ? s.charges.map((c) =>
                  c.id === data.charge_id ? { ...c, payment_status: newStatus } : c
                )
              : s.charges,
          }
        })
        return payment
      },

      deletePayment: (id) => {
        set((s) => ({ payments: s.payments.filter((p) => p.id !== id) }))
      },

      addExpense: (data) => {
        const expense: Expense = { ...data, id: uid('exp'), created_at: new Date().toISOString() }
        set((s) => ({ expenses: [...s.expenses, expense] }))
        return expense
      },

      updateExpense: (id, data) => {
        set((s) => ({
          expenses: s.expenses.map((e) => (e.id === id ? { ...e, ...data } : e)),
        }))
      },

      deleteExpense: (id) => {
        set((s) => ({ expenses: s.expenses.filter((e) => e.id !== id) }))
      },

      getChargesByLease: (leaseId) => get().charges.filter((c) => c.lease_id === leaseId),
      getChargesByTenant: (tenantId) => get().charges.filter((c) => c.tenant_id === tenantId),
      getPaymentsByCharge: (chargeId) => get().payments.filter((p) => p.charge_id === chargeId),
      getPaymentsByTenant: (tenantId) => get().payments.filter((p) => p.tenant_id === tenantId),
      getExpensesByProperty: (propertyId) =>
        get().expenses.filter((e) => e.property_id === propertyId),

      getMonthlyRentSummary: () => {
        const rentCharges = get().charges.filter((c) => c.type === 'rent')
        const totalCharged = rentCharges.reduce((s, c) => s + c.amount, 0)
        const totalCollected = get()
          .payments.filter((p) => rentCharges.some((c) => c.id === p.charge_id))
          .reduce((s, p) => s + p.amount, 0)
        const totalOutstanding = totalCharged - totalCollected
        return {
          totalCharged,
          totalCollected,
          totalOutstanding,
          collectionRate: totalCharged > 0 ? Math.round((totalCollected / totalCharged) * 100) : 0,
        }
      },
    }),
    { name: 'trm-accounting' }
  )
)
