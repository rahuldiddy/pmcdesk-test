import { Outlet, useNavigate } from 'react-router-dom'
import { Building2, LogOut } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { ROLE_LABELS } from '@/types'

const ROLE_BADGE: Record<string, string> = {
  tenant: 'bg-teal-100 text-teal-700',
  owner: 'bg-emerald-100 text-emerald-700',
  vendor: 'bg-slate-100 text-slate-600',
}

export function PortalShell() {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()

  const handleSignOut = () => {
    signOut()
    navigate('/login')
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <header className="h-14 bg-white border-b border-slate-200 flex items-center px-6 gap-4 shrink-0 shadow-sm">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 bg-navy-800 rounded-lg flex items-center justify-center">
            <Building2 className="w-4 h-4 text-white" />
          </div>
          <span className="font-bold text-navy-800 text-sm tracking-tight">TRM Portal</span>
        </div>

        <div className="flex-1" />

        {user && (
          <div className="flex items-center gap-3">
            <span className={`text-xs font-medium px-2.5 py-0.5 rounded-full ${ROLE_BADGE[user.role] ?? 'bg-slate-100 text-slate-600'}`}>
              {ROLE_LABELS[user.role]}
            </span>
            <span className="text-sm font-medium text-slate-700">{user.full_name}</span>
            <button
              onClick={handleSignOut}
              className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-red-500 transition-colors ml-1"
              title="Sign out"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Sign out</span>
            </button>
          </div>
        )}
      </header>

      <main className="flex-1 overflow-y-auto">
        <Outlet />
      </main>
    </div>
  )
}
