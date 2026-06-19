import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'
import { useRole } from '@/hooks/useRole'

export function ProtectedRoute() {
  const { isAuthenticated, isLoading } = useAuth()
  const { role } = useRole()

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-navy-800 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-slate-500">Loading...</p>
        </div>
      </div>
    )
  }

  if (!isAuthenticated) return <Navigate to="/login" replace />

  if (role === 'tenant') return <Navigate to="/portal/tenant" replace />
  if (role === 'owner') return <Navigate to="/portal/owner" replace />
  if (role === 'vendor') return <Navigate to="/portal/vendor" replace />

  return <Outlet />
}
