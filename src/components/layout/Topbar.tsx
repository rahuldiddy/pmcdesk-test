import { Menu, Bell, Search } from 'lucide-react'
import { getInitials } from '@/lib/utils'
import { useAuth } from '@/hooks/useAuth'

interface TopbarProps {
  onMenuClick: () => void
  title?: string
}

export function Topbar({ onMenuClick, title }: TopbarProps) {
  const { user } = useAuth()

  return (
    <header className="h-16 bg-white border-b border-slate-200 flex items-center px-4 gap-4 flex-shrink-0 sticky top-0 z-10">
      {/* Mobile menu toggle */}
      <button
        onClick={onMenuClick}
        className="lg:hidden p-2 rounded-md text-slate-500 hover:bg-slate-100 hover:text-slate-700"
      >
        <Menu className="w-5 h-5" />
      </button>

      {/* Page title */}
      {title && (
        <h1 className="text-base font-semibold text-slate-800 hidden sm:block">
          {title}
        </h1>
      )}

      {/* Search */}
      <div className="flex-1 max-w-md hidden md:flex items-center gap-2 bg-slate-100 rounded-md px-3 py-2">
        <Search className="w-4 h-4 text-slate-400 flex-shrink-0" />
        <input
          type="text"
          placeholder="Search..."
          className="bg-transparent text-sm text-slate-600 placeholder-slate-400 outline-none w-full"
        />
      </div>

      <div className="flex items-center gap-2 ml-auto">
        {/* Notifications */}
        <button className="relative p-2 rounded-md text-slate-500 hover:bg-slate-100 hover:text-slate-700">
          <Bell className="w-5 h-5" />
          <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-red-500 rounded-full" />
        </button>

        {/* Avatar */}
        {user && (
          <div className="flex items-center gap-2.5 ml-1">
            <div className="w-8 h-8 rounded-full bg-navy-800 flex items-center justify-center text-white text-xs font-semibold cursor-pointer">
              {getInitials(user.full_name)}
            </div>
            <div className="hidden sm:block">
              <p className="text-sm font-medium text-slate-800 leading-tight">
                {user.full_name.split(' ')[0]}
              </p>
            </div>
          </div>
        )}
      </div>
    </header>
  )
}
