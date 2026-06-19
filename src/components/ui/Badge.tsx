import { cn } from '@/lib/utils'
import type { ReactNode } from 'react'

type BadgeVariant =
  | 'default'
  | 'success'
  | 'warning'
  | 'danger'
  | 'info'
  | 'neutral'
  | 'navy'

interface BadgeProps {
  variant?: BadgeVariant
  children: ReactNode
  className?: string
}

const variants: Record<BadgeVariant, string> = {
  default: 'bg-slate-100 text-slate-700',
  success: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
  warning: 'bg-amber-50 text-amber-700 border border-amber-200',
  danger: 'bg-red-50 text-red-700 border border-red-200',
  info: 'bg-blue-50 text-blue-700 border border-blue-200',
  neutral: 'bg-slate-100 text-slate-600 border border-slate-200',
  navy: 'bg-navy-800 text-white',
}

export function Badge({ variant = 'default', children, className }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium',
        variants[variant],
        className
      )}
    >
      {children}
    </span>
  )
}

export function RoleBadge({ role }: { role: string }) {
  const map: Record<string, BadgeVariant> = {
    super_admin: 'danger',
    company_admin: 'navy',
    property_manager: 'info',
    leasing_agent: 'info',
    maintenance: 'warning',
    owner: 'success',
    tenant: 'neutral',
    vendor: 'neutral',
  }
  const labels: Record<string, string> = {
    super_admin: 'Super Admin',
    company_admin: 'Company Admin',
    property_manager: 'Prop. Manager',
    leasing_agent: 'Leasing Agent',
    maintenance: 'Maintenance',
    owner: 'Owner',
    tenant: 'Tenant',
    vendor: 'Vendor',
  }
  return <Badge variant={map[role] ?? 'default'}>{labels[role] ?? role}</Badge>
}

export function UnitStatusBadge({ status }: { status: string }) {
  const map: Record<string, BadgeVariant> = {
    occupied: 'success',
    vacant: 'info',
    notice: 'warning',
    maintenance: 'danger',
  }
  return (
    <Badge variant={map[status] ?? 'default'}>
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </Badge>
  )
}
