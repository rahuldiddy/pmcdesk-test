import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Applicant, Lease, MoveInItem, ApplicantStatus, LeaseStatus } from '@/types'
import {
  SEED_APPLICANTS,
  SEED_LEASES,
  DEFAULT_MOVE_IN_ITEMS,
} from '@/data/seed'

function uid(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
}

interface LeasingStore {
  applicants: Applicant[]
  leases: Lease[]
  _seeded: boolean

  ensureSeeded: () => void

  // Applicant CRUD
  addApplicant: (data: Omit<Applicant, 'id' | 'created_at'>) => Applicant
  updateApplicant: (id: string, data: Partial<Applicant>) => void
  deleteApplicant: (id: string) => void
  moveApplicant: (id: string, status: ApplicantStatus) => void

  // Lease CRUD
  addLease: (data: Omit<Lease, 'id' | 'created_at' | 'move_in_checklist'>) => Lease
  updateLease: (id: string, data: Partial<Lease>) => void
  deleteLease: (id: string) => void
  toggleChecklistItem: (leaseId: string, itemId: string) => void

  // Selectors
  getApplicantById: (id: string) => Applicant | undefined
  getLeaseById: (id: string) => Lease | undefined
  getLeasesByTenant: (tenantId: string) => Lease[]
  getLeaseByUnit: (unitId: string) => Lease | undefined
  getApplicantsByUnit: (unitId: string) => Applicant[]
  getExpiringLeases: (withinDays: number) => Lease[]
}

export const useLeasingStore = create<LeasingStore>()(
  persist(
    (set, get) => ({
      applicants: [],
      leases: [],
      _seeded: false,

      ensureSeeded: () => {
        if (get()._seeded) return
        set({ applicants: SEED_APPLICANTS, leases: SEED_LEASES, _seeded: true })
      },

      addApplicant: (data) => {
        const applicant: Applicant = {
          ...data,
          id: uid('applic'),
          created_at: new Date().toISOString(),
        }
        set((s) => ({ applicants: [...s.applicants, applicant] }))
        return applicant
      },

      updateApplicant: (id, data) => {
        set((s) => ({
          applicants: s.applicants.map((a) => (a.id === id ? { ...a, ...data } : a)),
        }))
      },

      deleteApplicant: (id) => {
        set((s) => ({ applicants: s.applicants.filter((a) => a.id !== id) }))
      },

      moveApplicant: (id, status) => {
        set((s) => ({
          applicants: s.applicants.map((a) =>
            a.id === id
              ? {
                  ...a,
                  status,
                  decision_date:
                    status === 'approved' || status === 'rejected' || status === 'converted'
                      ? new Date().toISOString()
                      : a.decision_date,
                }
              : a
          ),
        }))
      },

      addLease: (data) => {
        const lease: Lease = {
          ...data,
          id: uid('lease'),
          move_in_checklist: DEFAULT_MOVE_IN_ITEMS.map((i) => ({ ...i })),
          created_at: new Date().toISOString(),
        }
        set((s) => ({ leases: [...s.leases, lease] }))
        return lease
      },

      updateLease: (id, data) => {
        set((s) => ({
          leases: s.leases.map((l) => (l.id === id ? { ...l, ...data } : l)),
        }))
      },

      deleteLease: (id) => {
        set((s) => ({ leases: s.leases.filter((l) => l.id !== id) }))
      },

      toggleChecklistItem: (leaseId, itemId) => {
        set((s) => ({
          leases: s.leases.map((l) =>
            l.id === leaseId
              ? {
                  ...l,
                  move_in_checklist: l.move_in_checklist.map((item) =>
                    item.id === itemId ? { ...item, checked: !item.checked } : item
                  ),
                }
              : l
          ),
        }))
      },

      getApplicantById: (id) => get().applicants.find((a) => a.id === id),
      getLeaseById: (id) => get().leases.find((l) => l.id === id),
      getLeasesByTenant: (tenantId) => get().leases.filter((l) => l.tenant_id === tenantId),
      getLeaseByUnit: (unitId) =>
        get().leases.find((l) => l.unit_id === unitId && l.status === 'active'),
      getApplicantsByUnit: (unitId) =>
        get().applicants.filter((a) => a.unit_id === unitId),

      getExpiringLeases: (withinDays) => {
        const now = new Date()
        const cutoff = new Date(now.getTime() + withinDays * 24 * 60 * 60 * 1000)
        return get().leases.filter((l) => {
          if (l.status !== 'active') return false
          const end = new Date(l.end_date)
          return end >= now && end <= cutoff
        })
      },
    }),
    { name: 'trm-leasing' }
  )
)
