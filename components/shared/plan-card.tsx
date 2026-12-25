import { Lock, LockOpen, PiggyBank, Wallet } from 'lucide-react'
import { diffDays, formatDateLong, toDateKey } from '@/lib/dates'
import { formatNaira, pluralize } from '@/lib/format'
import type { Plan } from '@/lib/piggy/types'
import { cn } from '@/lib/utils'

export function PlanCard({
  plan,
  className,
  footer,
}: {
  plan: Plan
  className?: string
  footer?: React.ReactNode
}) {
  const unlocked = plan.status === 'unlocked'
  const totalDays = Math.max(1, diffDays(plan.start_date, plan.unlock_date))
  const daysRemaining = Math.max(0, diffDays(toDateKey(), plan.unlock_date))
  const timePct = Math.min(100, Math.round(((totalDays - daysRemaining) / totalDays) * 100))

  return (
    <section
      className={cn(
        'relative overflow-hidden rounded-3xl bg-primary p-6 text-primary-foreground shadow-[0_24px_50px_-30px_rgb(14_70_50/0.6)] sm:p-7',
        className,
      )}
      aria-label={`${plan.plan_months}-month savings plan summary`}
    >
      <PiggyBank
        className="pointer-events-none absolute -right-8 -bottom-10 size-60 opacity-[0.08]"
        strokeWidth={1.2}
        aria-hidden="true"
      />
      <div className="relative z-10">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary-foreground/12">
              <Wallet className="size-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-[15px] font-medium">Smart Saver Plan</h2>
              <p className="text-xs text-primary-foreground/65">
                {plan.plan_months}-month plan
              </p>
            </div>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-primary-foreground/12 px-2.5 py-1 text-[11px] font-medium whitespace-nowrap">
            {unlocked ? (
              <LockOpen className="size-3" aria-hidden="true" />
            ) : (
              <Lock className="size-3" aria-hidden="true" />
            )}
            {unlocked ? 'Unlocked' : 'Locked'}
          </span>
        </div>

        <p className="mt-6 text-xs font-medium tracking-[0.1em] text-primary-foreground/60 uppercase">
          Total approved savings
        </p>
        <div className="mt-1 flex flex-wrap items-end gap-x-3 gap-y-1">
          <p className="text-[38px] leading-none font-semibold tracking-tight tabular-nums sm:text-[42px]">
            {formatNaira(plan.total_kobo)}
          </p>
        </div>

        <div className="mt-5">
          <div className="flex items-center justify-between text-xs text-primary-foreground/70">
            <span>Time to unlock</span>
            <span className="font-semibold text-primary-foreground tabular-nums">
              {timePct}%
            </span>
          </div>
          <div
            className="mt-2 h-2 overflow-hidden rounded-full bg-primary-foreground/15"
            role="progressbar"
            aria-label="Plan time elapsed"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={timePct}
          >
            <div
              className="h-full rounded-full bg-primary-foreground transition-[width] duration-500"
              style={{ width: `${timePct}%` }}
            />
          </div>
        </div>

        <dl className="mt-6 grid grid-cols-3 gap-3 border-t border-primary-foreground/12 pt-4 text-sm">
          <div>
            <dt className="text-xs text-primary-foreground/55">Plan started</dt>
            <dd className="mt-0.5 font-medium">{formatDateLong(plan.start_date)}</dd>
          </div>
          <div>
            <dt className="text-xs text-primary-foreground/55">
              {unlocked ? 'Unlocked on' : 'Unlocks on'}
            </dt>
            <dd className="mt-0.5 font-medium">{formatDateLong(plan.unlock_date)}</dd>
          </div>
          <div>
            <dt className="text-xs text-primary-foreground/55">
              {unlocked ? 'Status' : 'Days left'}
            </dt>
            <dd className="mt-0.5 font-medium">
              {unlocked ? 'Ready to withdraw' : `${daysRemaining} ${pluralize(daysRemaining, 'day')}`}
            </dd>
          </div>
        </dl>

        <p className="mt-4 text-xs leading-relaxed text-primary-foreground/60">
          {unlocked
            ? 'Your savings have unlocked. You can withdraw them now.'
            : 'Only approved deposits count. Your savings stay locked until the unlock date.'}
        </p>

        {footer ? <div className="mt-5">{footer}</div> : null}
      </div>
    </section>
  )
}
