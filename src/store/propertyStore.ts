import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Property, Unit, Owner } from '@/types'
import { SEED_PROPERTIES, SEED_UNITS, SEED_OWNERS } from '@/data/seed'

function uid(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
}

interface PropertyStore {
  properties: Property[]
  units: Unit[]
  owners: Owner[]
  _seeded: boolean

  // Seeding
  ensureSeeded: () => void

  // Property CRUD
  addProperty: (data: Omit<Property, 'id' | 'created_at'>) => Property
  updateProperty: (id: string, data: Partial<Property>) => void
  deleteProperty: (id: string) => void

  // Unit CRUD
  addUnit: (data: Omit<Unit, 'id' | 'created_at'>) => Unit
  updateUnit: (id: string, data: Partial<Unit>) => void
  deleteUnit: (id: string) => void

  // Selectors
  getPropertyById: (id: string) => Property | undefined
  getOwnerById: (id: string) => Owner | undefined
  getUnitsByProperty: (propertyId: string) => Unit[]
  getPropertyStats: (propertyId: string) => {
    total: number
    occupied: number
    vacant: number
    notice: number
    maintenance: number
    monthlyRent: number
    occupancyPct: number
  }
}

export const usePropertyStore = create<PropertyStore>()(
  persist(
    (set, get) => ({
      properties: [],
      units: [],
      owners: [],
      _seeded: false,

      ensureSeeded: () => {
        if (get()._seeded) return
        set({
          properties: SEED_PROPERTIES,
          units: SEED_UNITS,
          owners: SEED_OWNERS,
          _seeded: true,
        })
      },

      addProperty: (data) => {
        const property: Property = {
          ...data,
          id: uid('prop'),
          created_at: new Date().toISOString(),
        }
        set((s) => ({ properties: [...s.properties, property] }))
        return property
      },

      updateProperty: (id, data) => {
        set((s) => ({
          properties: s.properties.map((p) =>
            p.id === id ? { ...p, ...data } : p
          ),
        }))
      },

      deleteProperty: (id) => {
        set((s) => ({
          properties: s.properties.filter((p) => p.id !== id),
          units: s.units.filter((u) => u.property_id !== id),
        }))
      },

      addUnit: (data) => {
        const unit: Unit = {
          ...data,
          id: uid('unit'),
          created_at: new Date().toISOString(),
        }
        set((s) => ({ units: [...s.units, unit] }))
        return unit
      },

      updateUnit: (id, data) => {
        set((s) => ({
          units: s.units.map((u) => (u.id === id ? { ...u, ...data } : u)),
        }))
      },

      deleteUnit: (id) => {
        set((s) => ({ units: s.units.filter((u) => u.id !== id) }))
      },

      getPropertyById: (id) => get().properties.find((p) => p.id === id),

      getOwnerById: (id) => get().owners.find((o) => o.id === id),

      getUnitsByProperty: (propertyId) =>
        get().units.filter((u) => u.property_id === propertyId),

      getPropertyStats: (propertyId) => {
        const units = get().units.filter((u) => u.property_id === propertyId)
        const occupied = units.filter((u) => u.status === 'occupied').length
        const vacant = units.filter((u) => u.status === 'vacant').length
        const notice = units.filter((u) => u.status === 'notice').length
        const maintenance = units.filter((u) => u.status === 'maintenance').length
        const monthlyRent = units
          .filter((u) => u.status === 'occupied')
          .reduce((sum, u) => sum + u.rent_amount, 0)
        return {
          total: units.length,
          occupied,
          vacant,
          notice,
          maintenance,
          monthlyRent,
          occupancyPct: units.length > 0 ? Math.round((occupied / units.length) * 100) : 0,
        }
      },
    }),
    {
      name: 'trm-properties',
    }
  )
)
