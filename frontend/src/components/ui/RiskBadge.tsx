// Epiderm — RiskBadge Component
import { AlertTriangle, CheckCircle, AlertOctagon } from 'lucide-react'
import { clsx } from 'clsx'

interface RiskBadgeProps {
  level: 'low' | 'medium' | 'high'
  large?: boolean
}

const CONFIG = {
  low: {
    label: 'Low Risk',
    className: 'risk-badge-low',
    icon: CheckCircle,
  },
  medium: {
    label: 'Medium Risk',
    className: 'risk-badge-medium',
    icon: AlertTriangle,
  },
  high: {
    label: 'High Risk',
    className: 'risk-badge-high',
    icon: AlertOctagon,
  },
}

export default function RiskBadge({ level, large = false }: RiskBadgeProps) {
  const { label, className, icon: Icon } = CONFIG[level] || CONFIG.low
  return (
    <span className={clsx(className, large && 'text-sm px-3 py-1')}>
      <Icon className={clsx('flex-shrink-0', large ? 'w-4 h-4' : 'w-3 h-3')} />
      {label}
    </span>
  )
}
