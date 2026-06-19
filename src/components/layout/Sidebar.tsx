import { NavLink, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard,
  Building2,
  CalendarDays,
  Workflow,
  FileSignature,
  Users,
  Briefcase,
  HardHat,
  Receipt,
  Wrench,
  CheckSquare,
  MessageSquare,
  FolderOpen,
  BarChart3,
  TrendingUp,
  Settings,
  LogOut,
  X,
  ChevronRight,
} from 'lucide-react'
import { cn, getInitials } from '@/lib/utils'
import { useAuth } from '@/hooks/useAuth'
import { useRole } from '@/hooks/useRole'
import { RoleBadge } from '@/components/ui/Badge'
import type { UserRole } from '@/types'

interface NavItem {
  label: string
  href: string
  icon: React.ElementType
  roles: UserRole[]
  badge?: string
}

interface NavSection {
  section: string
  items: NavItem[]
}

const ALL: UserRole[] = [
  'super_admin', 'company_admin', 'property_manager',
  'leasing_agent', 'maintenance', 'owner', 'tenant', 'vendor',
]
const STAFF: UserRole[] = ['super_admin', 'company_admin', 'property_manager', 'leasing_agent', 'maintenance']
const MGMT: UserRole[] = ['super_admin', 'company_admin', 'property_manager']
const ADMIN: UserRole[] = ['super_admin', 'company_admin']
const LEASING_UP: UserRole[] = ['super_admin', 'company_admin', 'property_manager', 'leasing_agent']

const navigation: (NavItem | NavSection)[] = [
  {
    label: 'Dashboard',
    href: '/app',
    icon: LayoutDashboard,
    roles: ALL,
  },
  {
    section: 'Properties',
    items: [
      { label: 'Rentals', href: '/app/rentals', icon: Building2, roles: STAFF },
      { label: 'Calendar', href: '/app/calendar', icon: CalendarDays, roles: [...STAFF, 'owner', 'tenant'] },
    ],
  },
  {
    section: 'Leasing',
    items: [
      { label: 'Pipeline', href: '/app/leasing', icon: Workflow, roles: LEASING_UP },
      { label: 'Leases', href: '/app/leases', icon: FileSignature, roles: LEASING_UP },
    ],
  },
  {
    section: 'People',
    items: [
      { label: 'Tenants', href: '/app/tenants', icon: Users, roles: LEASING_UP },
      { label: 'Owners', href: '/app/owners', icon: Briefcase, roles: MGMT },
      { label: 'Vendors', href: '/app/vendors', icon: HardHat, roles: [...MGMT, 'maintenance'] },
    ],
  },
  {
    section: 'Financials',
    items: [
      { label: 'Accounting', href: '/app/accounting', icon: Receipt, roles: MGMT },
    ],
  },
  {
    section: 'Operations',
    items: [
      { label: 'Maintenance', href: '/app/maintenance', icon: Wrench, roles: [...STAFF, 'tenant', 'vendor'] },
      { label: 'Tasks', href: '/app/tasks', icon: CheckSquare, roles: STAFF },
      { label: 'Communications', href: '/app/communications', icon: MessageSquare, roles: STAFF },
      { label: 'Files', href: '/app/files', icon: FolderOpen, roles: STAFF },
    ],
  },
  {
    section: 'Insights',
    items: [
      { label: 'Reports', href: '/app/reports', icon: BarChart3, roles: MGMT },
      { label: 'Analytics', href: '/app/analytics', icon: TrendingUp, roles: ADMIN },
    ],
  },
  {
    label: 'Settings',
    href: '/app/settings',
    icon: Settings,
    roles: ADMIN,
  },
]

function isNavItem(item: NavItem | NavSection): item is NavItem {
  return 'href' in item
}

interface SidebarProps {
  open: boolean
  onClose: () => void
}

export function Sidebar({ open, onClose }: SidebarProps) {
  const { user, signOut } = useAuth()
  const { role } = useRole()
  const navigate = useNavigate()

  const canSee = (roles: UserRole[]) => !!role && roles.includes(role)

  const handleSignOut = () => {
    signOut()
    navigate('/login')
  }

  return (
    <>
      {/* Mobile overlay */}
      {open && (
        <div
          className="fixed inset-0 bg-black/40 z-20 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          'fixed top-0 left-0 h-full w-60 bg-navy-800 flex flex-col z-30 transition-transform duration-200',
          'lg:translate-x-0 lg:static lg:z-auto',
          open ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        {/* Logo */}
        <div className="flex items-center justify-between h-16 px-5 border-b border-navy-700 flex-shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-white rounded-md flex items-center justify-center">
              <Building2 className="w-4 h-4 text-navy-800" />
            </div>
            <div>
              <p className="text-white font-semibold text-sm leading-tight">TRM Platform</p>
              <p className="text-navy-300 text-xs leading-tight">Property Management</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="lg:hidden text-navy-300 hover:text-white p-1"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Company */}
        {user && (
          <div className="px-4 py-3 border-b border-navy-700 flex-shrink-0">
            <p className="text-navy-300 text-xs truncate">{user.company_name}</p>
          </div>
        )}

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto py-3 px-2">
          {navigation.map((item, idx) => {
            if (isNavItem(item)) {
              if (!canSee(item.roles)) return null
              return (
                <NavLink
                  key={item.href}
                  to={item.href}
                  end={item.href === '/app'}
                  onClick={onClose}
                  className={({ isActive }) =>
                    cn(
                      'flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors mb-0.5',
                      isActive
                        ? 'bg-white/10 text-white'
                        : 'text-navy-200 hover:bg-white/5 hover:text-white'
                    )
                  }
                >
                  <item.icon className="w-4 h-4 flex-shrink-0" />
                  <span>{item.label}</span>
                  {item.badge && (
                    <span className="ml-auto bg-red-500 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center">
                      {item.badge}
                    </span>
                  )}
                </NavLink>
              )
            }

            // Section
            const visibleItems = item.items.filter((i) => canSee(i.roles))
            if (visibleItems.length === 0) return null

            return (
              <div key={idx} className="mt-4 first:mt-0">
                <p className="px-3 py-1 text-xs font-semibold text-navy-400 uppercase tracking-wider mb-1">
                  {item.section}
                </p>
                {visibleItems.map((navItem) => (
                  <NavLink
                    key={navItem.href}
                    to={navItem.href}
                    onClick={onClose}
                    className={({ isActive }) =>
                      cn(
                        'flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors mb-0.5',
                        isActive
                          ? 'bg-white/10 text-white'
                          : 'text-navy-200 hover:bg-white/5 hover:text-white'
                      )
                    }
                  >
                    <navItem.icon className="w-4 h-4 flex-shrink-0" />
                    <span>{navItem.label}</span>
                    <ChevronRight className="w-3 h-3 ml-auto opacity-0 group-hover:opacity-100" />
                  </NavLink>
                ))}
              </div>
            )
          })}
        </nav>

        {/* User section */}
        {user && (
          <div className="border-t border-navy-700 p-4 flex-shrink-0">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-8 h-8 rounded-full bg-navy-600 flex items-center justify-center text-white text-xs font-semibold flex-shrink-0">
                {getInitials(user.full_name)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-white text-sm font-medium truncate">{user.full_name}</p>
                <p className="text-navy-300 text-xs truncate">{user.email}</p>
              </div>
            </div>
            <RoleBadge role={user.role} />
            <button
              onClick={handleSignOut}
              className="mt-3 flex items-center gap-2 text-navy-300 hover:text-white text-xs w-full transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign out
            </button>
          </div>
        )}
      </aside>
    </>
  )
}
