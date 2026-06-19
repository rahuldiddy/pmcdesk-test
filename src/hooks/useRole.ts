import { useAuth } from './useAuth'
import type { UserRole } from '@/types'

export function useRole() {
  const { user } = useAuth()
  const role = user?.role

  const hasRole = (...roles: UserRole[]) => !!role && roles.includes(role)

  const isStaff = hasRole(
    'super_admin',
    'company_admin',
    'property_manager',
    'leasing_agent',
    'maintenance'
  )
  const isManagement = hasRole('super_admin', 'company_admin', 'property_manager')
  const isAdmin = hasRole('super_admin', 'company_admin')
  const isPortalUser = hasRole('owner', 'tenant', 'vendor')

  return { role, hasRole, isStaff, isManagement, isAdmin, isPortalUser }
}
