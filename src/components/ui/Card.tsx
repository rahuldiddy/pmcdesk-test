import { cn } from '@/lib/utils'
import type { HTMLAttributes, ReactNode } from 'react'

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode
}

export function Card({ children, className, ...props }: CardProps) {
  return (
    <div
      className={cn(
        'bg-white rounded-lg border border-slate-200 shadow-sm',
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
}

export function CardHeader({ children, className, ...props }: CardProps) {
  return (
    <div
      className={cn('px-5 py-4 border-b border-slate-100 flex items-center justify-between', className)}
      {...props}
    >
      {children}
    </div>
  )
}

export function CardTitle({ children, className, ...props }: CardProps) {
  return (
    <h3
      className={cn('text-sm font-semibold text-slate-800', className)}
      {...props}
    >
      {children}
    </h3>
  )
}

export function CardContent({ children, className, ...props }: CardProps) {
  return (
    <div className={cn('px-5 py-4', className)} {...props}>
      {children}
    </div>
  )
}

interface KpiCardProps {
  title: string
  value: string | number
  subtitle?: string
  icon: ReactNode
  trend?: { value: number; label: string }
  color?: 'navy' | 'emerald' | 'amber' | 'red' | 'blue' | 'purple'
}

const colorMap = {
  navy: {
    bg: 'bg-navy-50',
    icon: 'bg-navy-800 text-white',
    value: 'text-navy-900',
  },
  emerald: {
    bg: 'bg-emerald-50',
    icon: 'bg-emerald-600 text-white',
    value: 'text-emerald-900',
  },
  amber: {
    bg: 'bg-amber-50',
    icon: 'bg-amber-500 text-white',
    value: 'text-amber-900',
  },
  red: {
    bg: 'bg-red-50',
    icon: 'bg-red-600 text-white',
    value: 'text-red-900',
  },
  blue: {
    bg: 'bg-blue-50',
    icon: 'bg-blue-600 text-white',
    value: 'text-blue-900',
  },
  purple: {
    bg: 'bg-purple-50',
    icon: 'bg-purple-600 text-white',
    value: 'text-purple-900',
  },
}

export function KpiCard({
  title,
  value,
  subtitle,
  icon,
  trend,
  color = 'navy',
}: KpiCardProps) {
  const colors = colorMap[color]
  return (
    <Card className={cn('hover:shadow-md transition-shadow', colors.bg)}>
      <CardContent className="p-5">
        <div className="flex items-start justify-between">
          <div className="flex-1 min-w-0">
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wide mb-1">
              {title}
            </p>
            <p className={cn('text-2xl font-bold', colors.value)}>{value}</p>
            {subtitle && (
              <p className="text-xs text-slate-500 mt-1">{subtitle}</p>
            )}
            {trend && (
              <p
                className={cn(
                  'text-xs mt-1 font-medium',
                  trend.value >= 0 ? 'text-emerald-600' : 'text-red-600'
                )}
              >
                {trend.value >= 0 ? '↑' : '↓'} {Math.abs(trend.value)}%{' '}
                {trend.label}
              </p>
            )}
          </div>
          <div className={cn('w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ml-3', colors.icon)}>
            {icon}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
