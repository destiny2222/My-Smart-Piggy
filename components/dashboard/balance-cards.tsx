'use client'

import Link from 'next/link'
import { ArrowUpRight, Clock, Info, Lock, LockOpen, PiggyBank } from 'lucide-react'
import { Skeleton } from '@/components/ui/skeleton'
import { formatDateLong } from '@/lib/dates'
import { formatNaira } from '@/lib/format'
import { useWithdrawals } from '@/lib/piggy/hooks'
import type { Dashboard } from '@/lib/piggy/types'
import { cn } from '@/lib/utils'

const LINK =
  'inline-flex items-center gap-1 rounded-sm font-semibold outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50'

function StatCard({
  label,
  kobo,
  hint,
  icon: Icon,
  tone,
  action,
}: {
  label: string
  /** Undefined while it is still loading. */
  kobo: number | undefined
  hint: string
  icon: typeof Clock
  tone: string
  action?: { href: string; label: string }
}) {
  return (
    <div className="card-surface flex flex-col p-5">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-sm font-medium text-muted-foreground">{label}</h3>
        <span className={cn('flex size-9 shrink-0 items-center justify-center rounded-xl', tone)}>
          <Icon className="size-[18px]" aria-hidden="true" />
        </span>
      </div>
      {kobo === undefined ? (
        <Skeleton className="mt-3 h-7 w-28" />
      ) : (
        <p className="mt-3 text-2xl font-semibold tracking-tight break-words">{formatNaira(kobo)}</p>
      )}
      <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{hint}</p>
      {action ? (
        <Link href={action.href} className={cn(LINK, 'mt-auto self-start pt-3 text-xs text-brand')}>
          {action.label}
          <ArrowUpRight className="size-3.5" aria-hidden="true" />
        </Link>
      ) : null}
    </div>
  )
}

export function BalanceCards({ dashboard }: { dashboard: Dashboard }) {
  const { data: withdrawals, error } = useWithdrawals()
  const { balance_kobo, pending_kobo, recorded_payments_kobo, active_plan, withdrawable_plans } = dashboard

  // An unlocked plan with a withdrawal under way is no longer available to request.
  const processing = withdrawals?.filter((item) => item.status === 'pending')
  const available = processing
    ? withdrawable_plans
        .filter((plan) => !processing.some((item) => item.plan_id === plan.id))
        .reduce((sum, plan) => sum + plan.total_kobo, 0)
    : undefined
  const processingKobo = processing?.reduce((sum, item) => sum + item.amount_kobo, 0) ?? 0

  return (
    <section aria-label="Your balances" className="flex flex-col gap-3">
      <div className="grid gap-3 sm:grid-cols-3 xl:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div className="relative overflow-hidden rounded-2xl bg-linear-to-br from-primary to-[oklch(0.33_0.075_165)] p-5 text-primary-foreground shadow-[0_20px_40px_-28px_rgb(14_70_50/0.7)] sm:col-span-3 xl:col-span-1">
          <PiggyBank
            className="pointer-events-none absolute -right-5 -bottom-7 size-32 opacity-[0.1]"
            strokeWidth={1.3}
            aria-hidden="true"
          />
          <h2 className="text-sm font-medium text-primary-foreground/75">Total balance</h2>
          <p className="mt-3 text-[34px] leading-tight font-semibold tracking-tight break-words">
            {formatNaira(balance_kobo)}
          </p>
          <p className="mt-1 text-xs leading-relaxed text-primary-foreground/70">
            Everything Smart Piggy holds for you.
          </p>
        </div>

        <StatCard
          label="Available"
          kobo={error && !withdrawals ? 0 : available}
          hint={
            error && !withdrawals
              ? 'We couldn’t check this. See Savings.'
              : processingKobo > 0
                ? `${formatNaira(processingKobo)} is being processed.`
                : available
                  ? 'Unlocked and ready to withdraw.'
                  : 'Savings show here once a plan unlocks.'
          }
          icon={LockOpen}
          tone="bg-success/10 text-success"
          action={available ? { href: '/savings', label: 'Withdraw' } : undefined}
        />
        <StatCard
          label="Locked in plan"
          kobo={active_plan?.total_kobo ?? 0}
          hint={active_plan ? `Unlocks ${formatDateLong(active_plan.unlock_date)}.` : 'You have no active plan.'}
          icon={Lock}
          tone="bg-brand/10 text-brand"
          action={{ href: '/savings', label: active_plan ? 'View plan' : 'Choose a plan' }}
        />
        <StatCard
          label="Pending review"
          kobo={pending_kobo}
          hint={pending_kobo > 0 ? 'Counts once approved.' : 'Nothing is waiting for review.'}
          icon={Clock}
          tone="bg-warning/12 text-warning"
          action={pending_kobo > 0 ? { href: '/history', label: 'See details' } : undefined}
        />
      </div>

      {recorded_payments_kobo > 0 ? (
        <div className="flex items-start gap-2.5 rounded-2xl border border-border bg-card px-4 py-3 text-xs leading-relaxed text-muted-foreground">
          <Info className="mt-0.5 size-4 shrink-0 text-brand" aria-hidden="true" />
          <p>
            Your total includes <span className="font-semibold text-foreground">{formatNaira(recorded_payments_kobo)}</span>{' '}
            recorded by Smart Piggy. It is not part of a savings plan, so it can’t be withdrawn in the app. Smart Piggy
            pays it back to you directly.{' '}
            <Link href="/history" className={cn(LINK, 'text-brand')}>
              See entries
            </Link>
          </p>
        </div>
      ) : null}
    </section>
  )
}
