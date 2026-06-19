import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Tenant, Vendor, ContactLog } from '@/types'
import { SEED_TENANTS, SEED_VENDORS, SEED_CONTACT_LOGS } from '@/data/seed'

function uid(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
}

interface PeopleStore {
  tenants: Tenant[]
  vendors: Vendor[]
  contactLogs: ContactLog[]
  _seeded: boolean

  ensureSeeded: () => void

  // Tenant CRUD
  addTenant: (data: Omit<Tenant, 'id' | 'created_at'>) => Tenant
  updateTenant: (id: string, data: Partial<Tenant>) => void
  deleteTenant: (id: string) => void

  // Vendor CRUD
  addVendor: (data: Omit<Vendor, 'id' | 'created_at'>) => Vendor
  updateVendor: (id: string, data: Partial<Vendor>) => void
  deleteVendor: (id: string) => void

  // Contact log CRUD
  addContactLog: (data: Omit<ContactLog, 'id' | 'created_at'>) => ContactLog
  deleteContactLog: (id: string) => void

  // Selectors
  getTenantById: (id: string) => Tenant | undefined
  getVendorById: (id: string) => Vendor | undefined
  getContactLogsFor: (
    linkedType: ContactLog['linked_type'],
    linkedId: string
  ) => ContactLog[]
}

export const usePeopleStore = create<PeopleStore>()(
  persist(
    (set, get) => ({
      tenants: [],
      vendors: [],
      contactLogs: [],
      _seeded: false,

      ensureSeeded: () => {
        if (get()._seeded) return
        set({
          tenants: SEED_TENANTS,
          vendors: SEED_VENDORS,
          contactLogs: SEED_CONTACT_LOGS,
          _seeded: true,
        })
      },

      addTenant: (data) => {
        const tenant: Tenant = {
          ...data,
          id: uid('tenant'),
          created_at: new Date().toISOString(),
        }
        set((s) => ({ tenants: [...s.tenants, tenant] }))
        return tenant
      },

      updateTenant: (id, data) => {
        set((s) => ({
          tenants: s.tenants.map((t) => (t.id === id ? { ...t, ...data } : t)),
        }))
      },

      deleteTenant: (id) => {
        set((s) => ({ tenants: s.tenants.filter((t) => t.id !== id) }))
      },

      addVendor: (data) => {
        const vendor: Vendor = {
          ...data,
          id: uid('vendor'),
          created_at: new Date().toISOString(),
        }
        set((s) => ({ vendors: [...s.vendors, vendor] }))
        return vendor
      },

      updateVendor: (id, data) => {
        set((s) => ({
          vendors: s.vendors.map((v) => (v.id === id ? { ...v, ...data } : v)),
        }))
      },

      deleteVendor: (id) => {
        set((s) => ({ vendors: s.vendors.filter((v) => v.id !== id) }))
      },

      addContactLog: (data) => {
        const log: ContactLog = {
          ...data,
          id: uid('log'),
          created_at: new Date().toISOString(),
        }
        set((s) => ({ contactLogs: [...s.contactLogs, log] }))
        return log
      },

      deleteContactLog: (id) => {
        set((s) => ({ contactLogs: s.contactLogs.filter((l) => l.id !== id) }))
      },

      getTenantById: (id) => get().tenants.find((t) => t.id === id),
      getVendorById: (id) => get().vendors.find((v) => v.id === id),

      getContactLogsFor: (linkedType, linkedId) =>
        get()
          .contactLogs.filter(
            (l) => l.linked_type === linkedType && l.linked_id === linkedId
          )
          .sort(
            (a, b) =>
              new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
          ),
    }),
    {
      name: 'trm-people',
    }
  )
)
