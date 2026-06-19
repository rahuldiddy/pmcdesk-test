import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { WorkOrder, MaintenanceStatus } from '@/types'
import { SEED_WORK_ORDERS } from '@/data/seed'

function uid() {
  return `wo-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
}

interface MaintenanceState {
  workOrders: WorkOrder[]
  _seeded: boolean
  ensureSeeded: () => void
  addWorkOrder: (data: Omit<WorkOrder, 'id' | 'created_at'>) => void
  updateWorkOrder: (id: string, data: Partial<Omit<WorkOrder, 'id' | 'created_at'>>) => void
  deleteWorkOrder: (id: string) => void
  advanceStatus: (id: string, status: MaintenanceStatus) => void
  getWorkOrdersByProperty: (propertyId: string) => WorkOrder[]
  getWorkOrdersByUnit: (unitId: string) => WorkOrder[]
  getWorkOrdersByVendor: (vendorId: string) => WorkOrder[]
  getOpenCount: () => number
}

export const useMaintenanceStore = create<MaintenanceState>()(
  persist(
    (set, get) => ({
      workOrders: [],
      _seeded: false,

      ensureSeeded: () => {
        if (!get()._seeded) {
          set({ workOrders: SEED_WORK_ORDERS, _seeded: true })
        }
      },

      addWorkOrder: (data) => {
        const workOrder: WorkOrder = {
          ...data,
          id: uid(),
          created_at: new Date().toISOString(),
        }
        set((s) => ({ workOrders: [workOrder, ...s.workOrders] }))
      },

      updateWorkOrder: (id, data) => {
        set((s) => ({
          workOrders: s.workOrders.map((wo) =>
            wo.id === id ? { ...wo, ...data } : wo
          ),
        }))
      },

      deleteWorkOrder: (id) => {
        set((s) => ({ workOrders: s.workOrders.filter((wo) => wo.id !== id) }))
      },

      advanceStatus: (id, status) => {
        const completedDate =
          status === 'completed' ? new Date().toISOString().split('T')[0] : undefined
        set((s) => ({
          workOrders: s.workOrders.map((wo) =>
            wo.id === id
              ? {
                  ...wo,
                  status,
                  ...(completedDate ? { completed_date: completedDate } : {}),
                }
              : wo
          ),
        }))
      },

      getWorkOrdersByProperty: (propertyId) =>
        get().workOrders.filter((wo) => wo.property_id === propertyId),

      getWorkOrdersByUnit: (unitId) =>
        get().workOrders.filter((wo) => wo.unit_id === unitId),

      getWorkOrdersByVendor: (vendorId) =>
        get().workOrders.filter((wo) => wo.vendor_id === vendorId),

      getOpenCount: () =>
        get().workOrders.filter(
          (wo) =>
            wo.status === 'new' ||
            wo.status === 'assigned' ||
            wo.status === 'in_progress' ||
            wo.status === 'waiting'
        ).length,
    }),
    { name: 'trm-maintenance' }
  )
)
