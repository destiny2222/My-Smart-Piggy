import { CircleCheck, CircleX, Clock } from 'lucide-react'
import type { Deposit } from '@/lib/piggy/types'
import { cn } from '@/lib/utils'

const STYLES: Record<Deposit['status'], { label: string; className: string; Icon: typeof Clock }> = {
  approved: {
    label: 'Approved',
    className: 'bg-success/10 text-success',
    Icon: CircleCheck,
  },
  pending: {
    label: 'Pending review',
    className: 'bg-warning/12 text-warning',
    Icon: Clock,
  },
  rejected: {
    label: 'Rejected',
    className: 'bg-destructive/10 text-destructive',
    Icon: CircleX,
  },
}

export function DepositStatusBadge({
  status,
  className,
}: {
  status: Deposit['status']
  className?: string
}) {
  const { label, className: tone, Icon } = STYLES[status]
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium whitespace-nowrap',
        tone,
        className,
      )}
    >
      <Icon className="size-3.5" aria-hidden="true" />
      {label}
    </span>
  )
}
