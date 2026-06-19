import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Building2, Shield, Users, Wrench, Home, Store, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { useAuth } from '@/hooks/useAuth'
import type { UserRole } from '@/types'

interface DemoRole {
  role: UserRole
  label: string
  description: string
  icon: React.ElementType
  color: string
}

const DEMO_ROLES: DemoRole[] = [
  {
    role: 'company_admin',
    label: 'Company Admin',
    description: 'Full platform access, all modules',
    icon: Shield,
    color: 'bg-navy-800',
  },
  {
    role: 'property_manager',
    label: 'Property Manager',
    description: 'Manage properties, leases, maintenance',
    icon: Building2,
    color: 'bg-blue-600',
  },
  {
    role: 'leasing_agent',
    label: 'Leasing Agent',
    description: 'Pipeline, applications, leases',
    icon: ChevronRight,
    color: 'bg-indigo-600',
  },
  {
    role: 'maintenance',
    label: 'Maintenance',
    description: 'Work orders and repairs',
    icon: Wrench,
    color: 'bg-amber-600',
  },
  {
    role: 'owner',
    label: 'Owner Portal',
    description: 'View properties and financials',
    icon: Home,
    color: 'bg-emerald-600',
  },
  {
    role: 'tenant',
    label: 'Tenant Portal',
    description: 'Lease, payments, maintenance',
    icon: Users,
    color: 'bg-teal-600',
  },
  {
    role: 'vendor',
    label: 'Vendor Portal',
    description: 'Assigned work orders',
    icon: Store,
    color: 'bg-slate-600',
  },
]

export default function LoginPage() {
  const navigate = useNavigate()
  const { signInDemo } = useAuth()
  const [loading, setLoading] = useState<UserRole | null>(null)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  const getRedirectPath = (role: UserRole): string => {
    if (role === 'tenant') return '/portal/tenant'
    if (role === 'owner') return '/portal/owner'
    if (role === 'vendor') return '/portal/vendor'
    return '/app'
  }

  const handleDemoLogin = (role: UserRole) => {
    setLoading(role)
    setTimeout(() => {
      signInDemo(role)
      navigate(getRedirectPath(role))
    }, 300)
  }

  const handleEmailLogin = (e: React.FormEvent) => {
    e.preventDefault()
    // Supabase auth will be wired here in a future update
    // For now default to company_admin demo
    void email
    void password
    handleDemoLogin('company_admin')
  }

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Left panel — branding */}
      <div className="hidden lg:flex lg:w-96 bg-navy-800 flex-col justify-between p-10">
        <div>
          <div className="flex items-center gap-3 mb-12">
            <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center">
              <Building2 className="w-5 h-5 text-navy-800" />
            </div>
            <div>
              <p className="text-white font-bold text-lg leading-tight">TRM Platform</p>
              <p className="text-navy-300 text-sm">Property Management</p>
            </div>
          </div>

          <h2 className="text-3xl font-bold text-white leading-snug mb-4">
            Manage every property,<br />every tenant,<br />every lease.
          </h2>
          <p className="text-navy-200 text-sm leading-relaxed">
            A modern property management platform built for teams that want clarity, not complexity.
          </p>
        </div>

        <div className="space-y-3">
          {[
            '8 role-based access levels',
            'Full leasing pipeline',
            'Maintenance tracking',
            'Owner & tenant portals',
          ].map((feat) => (
            <div key={feat} className="flex items-center gap-2">
              <div className="w-1.5 h-1.5 rounded-full bg-navy-400" />
              <span className="text-navy-200 text-sm">{feat}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Right panel — login */}
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-md">
          {/* Mobile logo */}
          <div className="flex items-center gap-2 mb-8 lg:hidden">
            <div className="w-9 h-9 bg-navy-800 rounded-xl flex items-center justify-center">
              <Building2 className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-navy-800 text-lg">TRM Platform</span>
          </div>

          <h1 className="text-2xl font-bold text-slate-900 mb-1">Sign in</h1>
          <p className="text-slate-500 text-sm mb-8">
            Enter your credentials or use a demo role below.
          </p>

          {/* Email form */}
          <form onSubmit={handleEmailLogin} className="space-y-4 mb-6">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Email address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
                className="w-full h-10 px-3 border border-slate-300 rounded-md text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-navy-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full h-10 px-3 border border-slate-300 rounded-md text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-navy-500 focus:border-transparent"
              />
            </div>
            <Button type="submit" className="w-full" size="lg">
              Sign in
            </Button>
          </form>

          {/* Divider */}
          <div className="relative mb-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-200" />
            </div>
            <div className="relative flex justify-center">
              <span className="bg-slate-50 px-3 text-xs text-slate-400 font-medium uppercase tracking-wide">
                Demo — Quick Access
              </span>
            </div>
          </div>

          {/* Demo role cards */}
          <div className="grid grid-cols-1 gap-2">
            {DEMO_ROLES.map(({ role, label, description, icon: Icon, color }) => (
              <button
                key={role}
                onClick={() => handleDemoLogin(role)}
                disabled={loading !== null}
                className="flex items-center gap-3 p-3 rounded-lg border border-slate-200 bg-white hover:border-navy-300 hover:bg-navy-50 text-left transition-colors group disabled:opacity-50 disabled:pointer-events-none"
              >
                <div className={`w-8 h-8 rounded-md ${color} flex items-center justify-center flex-shrink-0`}>
                  <Icon className="w-4 h-4 text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-800">{label}</p>
                  <p className="text-xs text-slate-400 truncate">{description}</p>
                </div>
                {loading === role ? (
                  <svg className="animate-spin h-4 w-4 text-navy-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                ) : (
                  <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-navy-500 transition-colors" />
                )}
              </button>
            ))}
          </div>

          <p className="text-center text-xs text-slate-400 mt-6">
            TRM Platform · Stage 1 MVP · Demo Mode
          </p>
        </div>
      </div>
    </div>
  )
}
