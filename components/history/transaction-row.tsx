'use client'

import { CircleCheck, CircleX, Clock } from 'lucide-react'
import { DepositStatusBadge } from '@/components/shared/status-badge'
import { formatDateShort, relativeTime } from '@/lib/dates'
import { formatNaira } from '@/lib/format'
import type { Deposit } from '@/lib/piggy/types'
import { cn } from '@/lib/utils'

const STATUS_TILE: Record<Deposit['status'], { className: string; Icon: typeof Clock }> = {
  approved: { className: 'bg-success/10 text-success', Icon: CircleCheck },
  pending: { className: 'bg-warning/12 text-warning', Icon: Clock },
  rejected: { className: 'bg-destructive/10 text-destructive', Icon: CircleX },
}

export function TransactionRow({
  deposit,
  onResend,
}: {
  deposit: Deposit
  onResend?: (deposit: Deposit) => void
}) {
  const { className: tileTone, Icon } = STATUS_TILE[deposit.status]

  return (
    <li className="flex items-start gap-3 px-4 py-4 sm:px-5">
      <span className={cn('mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl', tileTone)}>
        <Icon className="size-4" aria-hidden="true" />
      </span>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
          <p className="text-sm font-semibold tabular-nums">{formatNaira(deposit.amount_kobo)}</p>
          <DepositStatusBadge status={deposit.status} />
        </div>
        <p className="mt-0.5 truncate text-xs text-muted-foreground">
          Transfer <time dateTime={deposit.date}>{formatDateShort(deposit.date)}</time> · {deposit.plan_months}-month plan
        </p>
        <p className="mt-0.5 truncate text-[11px] text-muted-foreground/80">
          Submitted {relativeTime(deposit.submitted_at)} · Ref {deposit.reference}
        </p>
        {deposit.status === 'rejected' && deposit.rejection_reason ? (
          <p className="mt-2 rounded-lg bg-destructive/8 px-2.5 py-2 text-xs leading-relaxed text-destructive">
            {deposit.rejection_reason}
          </p>
        ) : null}
        {deposit.status === 'rejected' && onResend ? (
          <button type="button" className="mt-2 text-xs font-semibold text-brand hover:underline" onClick={() => onResend(deposit)}>
            Correct and send again
          </button>
        ) : null}
      </div>
    </li>
  )
}
