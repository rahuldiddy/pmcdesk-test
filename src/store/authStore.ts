import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { AuthUser, UserRole } from '@/types'

const DEMO_USERS: AuthUser[] = [
  {
    id: 'demo-1',
    email: 'admin@demo.trm',
    full_name: 'Alex Rivera',
    role: 'company_admin',
    company_id: 'company-demo',
    company_name: 'Apex Property Management',
  },
  {
    id: 'demo-2',
    email: 'manager@demo.trm',
    full_name: 'Morgan Chen',
    role: 'property_manager',
    company_id: 'company-demo',
    company_name: 'Apex Property Management',
  },
  {
    id: 'demo-3',
    email: 'leasing@demo.trm',
    full_name: 'Lane Kaminsky',
    role: 'leasing_agent',
    company_id: 'company-demo',
    company_name: 'Apex Property Management',
  },
  {
    id: 'demo-4',
    email: 'maint@demo.trm',
    full_name: 'Marcus Webb',
    role: 'maintenance',
    company_id: 'company-demo',
    company_name: 'Apex Property Management',
  },
  {
    id: 'demo-5',
    email: 'owner@demo.trm',
    full_name: 'Robert Chen',
    role: 'owner',
    company_id: 'company-demo',
    company_name: 'Apex Property Management',
    linked_id: 'owner-1',
  },
  {
    id: 'demo-6',
    email: 'tenant@demo.trm',
    full_name: 'Jordan Blake',
    role: 'tenant',
    company_id: 'company-demo',
    company_name: 'Apex Property Management',
    linked_id: 'tenant-1',
  },
  {
    id: 'demo-7',
    email: 'vendor@demo.trm',
    full_name: 'Mike Torres',
    role: 'vendor',
    company_id: 'company-demo',
    company_name: 'Apex Property Management',
    linked_id: 'vendor-1',
  },
]

interface AuthState {
  user: AuthUser | null
  isLoading: boolean
  signInDemo: (role: UserRole) => void
  signOut: () => void
  setUser: (user: AuthUser | null) => void
  setLoading: (loading: boolean) => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      isLoading: false,

      signInDemo: (role: UserRole) => {
        const demoUser = DEMO_USERS.find((u) => u.role === role)
        if (demoUser) {
          set({ user: demoUser })
        }
      },

      signOut: () => {
        set({ user: null })
      },

      setUser: (user) => set({ user }),
      setLoading: (isLoading) => set({ isLoading }),
    }),
    {
      name: 'trm-auth',
      partialize: (state) => ({ user: state.user }),
    }
  )
)

export { DEMO_USERS }
