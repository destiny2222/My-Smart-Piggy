'use client'

import { ArrowDownLeft, ArrowUpRight, Minus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { formatDateLong } from '@/lib/dates'
import { formatNaira } from '@/lib/format'
import { useRecordedPayments } from '@/lib/piggy/hooks'
import { cn } from '@/lib/utils'

const KINDS = {
  Deposit: { label: 'Received', sign: '+', Icon: ArrowDownLeft, tone: 'bg-success/10 text-success' },
  Payout: { label: 'Paid back to you', sign: '−', Icon: ArrowUpRight, tone: 'bg-muted text-muted-foreground' },
  Deduction: { label: 'Deducted', sign: '−', Icon: Minus, tone: 'bg-destructive/10 text-destructive' },
}

/** Entries an admin recorded by hand. Renders nothing for customers who have none. */
export function RecordedPayments() {
  const { data, error, mutate } = useRecordedPayments()

  if (!data?.length && !error) return null

  return (
    <section className="card-surface overflow-hidden" aria-labelledby="recorded-payments-heading">
      <div className="border-b border-border px-4 py-4 sm:px-5">
        <h2 id="recorded-payments-heading" className="text-base font-semibold tracking-tight">
          Recorded by Smart Piggy
        </h2>
        <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
          Payments, paybacks and deductions recorded by our team, including everything paid before Smart Piggy 2.0.
          Payments recorded here don&apos;t count towards plans, streaks or levels. A deduction can also come out of a
          savings plan.
        </p>
      </div>

      {!data ? (
        <div className="flex flex-col items-start gap-3 px-5 py-6">
          <p className="text-sm text-muted-foreground">{error?.message}</p>
          <Button variant="outline" className="rounded-xl" onClick={() => void mutate()}>
            Try again
          </Button>
        </div>
      ) : (
        <ul className="divide-y divide-border">
          {/* The API sends the oldest first. */}
          {[...data].reverse().map((entry) => {
            const { label, sign, Icon, tone } = KINDS[entry.type]
            // Already a calendar day, sent as midnight UTC.
            const day = entry.paid_date.slice(0, 10)
            return (
              <li key={entry.id} className="flex items-start gap-3 px-4 py-4 sm:px-5">
                <span className={cn('mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl', tone)}>
                  <Icon className="size-4" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
                    <p className="text-sm font-semibold tabular-nums">
                      {sign}
                      {formatNaira(Math.round(Number(entry.amount_paid) * 100))}
                    </p>
                    <span className="text-xs font-medium text-muted-foreground">
                      {label}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    <time dateTime={day}>{formatDateLong(day)}</time>
                  </p>
                  {entry.description ? (
                    <p className="mt-0.5 text-xs break-words text-muted-foreground/80">{entry.description}</p>
                  ) : null}
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
