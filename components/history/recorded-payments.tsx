'use client'

import { ArrowDownLeft, ArrowUpRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { formatDateLong } from '@/lib/dates'
import { formatNaira } from '@/lib/format'
import { useRecordedPayments } from '@/lib/piggy/hooks'
import { cn } from '@/lib/utils'

/** Money an admin recorded by hand. Renders nothing for customers who have none. */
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
          Payments added or paid back by our team, including everything paid before Smart Piggy 2.0. They don&apos;t
          count towards plans, streaks or levels.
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
            const payout = entry.type === 'Payout'
            const Icon = payout ? ArrowUpRight : ArrowDownLeft
            // Already a calendar day, sent as midnight UTC.
            const day = entry.paid_date.slice(0, 10)
            return (
              <li key={entry.id} className="flex items-start gap-3 px-4 py-4 sm:px-5">
                <span
                  className={cn(
                    'mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl',
                    payout ? 'bg-muted text-muted-foreground' : 'bg-success/10 text-success',
                  )}
                >
                  <Icon className="size-4" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
                    <p className="text-sm font-semibold tabular-nums">
                      {payout ? '−' : '+'}
                      {formatNaira(Math.round(Number(entry.amount_paid) * 100))}
                    </p>
                    <span className="text-xs font-medium text-muted-foreground">
                      {payout ? 'Paid back to you' : 'Received'}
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
