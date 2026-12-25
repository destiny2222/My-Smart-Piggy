'use client'

import { useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { CircleCheck, Flame, LoaderCircle, Lock, Plus, ShieldCheck, Sparkles, Target, Wallet } from 'lucide-react'
import { toast } from 'sonner'
import { HistoryBrowser } from '@/components/history/history-browser'
import { DepositDialog } from '@/components/savings/deposit-dialog'
import { WithdrawDialog } from '@/components/savings/withdraw-dialog'
import { FormAlert } from '@/components/shared/form-alert'
import { PageHeader } from '@/components/shared/page-header'
import { PlanCard } from '@/components/shared/plan-card'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { PLAN_OPTIONS } from '@/lib/constants'
import { addMonths, diffDays, formatDateLong, toDateKey } from '@/lib/dates'
import { formatNaira } from '@/lib/format'
import { savings } from '@/lib/piggy/api'
import { ApiError } from '@/lib/piggy/client'
import { usePlans, useRefresh, useWithdrawals } from '@/lib/piggy/hooks'
import type { Deposit, Plan, PlanMonths, Withdrawal } from '@/lib/piggy/types'
import { cn } from '@/lib/utils'

const PLAN_META: Record<PlanMonths, { name: string; blurb: string }> = {
  3: { name: 'Short sprint', blurb: 'A quarter to prove the habit.' },
  6: { name: 'Steady habit', blurb: 'Half a year of daily deposits.' },
  12: { name: 'Full year', blurb: 'A full year, one day at a time.' },
}

const HOW_IT_WORKS = [
  {
    icon: Wallet,
    title: 'Transfer from your bank',
    copy: 'Send ₦500 or more to the Smart Piggy account each day you want to save.',
  },
  {
    icon: ShieldCheck,
    title: 'Upload the receipt',
    copy: 'A reviewer checks the amount, date, and bank reference against your receipt.',
  },
  {
    icon: Flame,
    title: 'Light up the day',
    copy: 'Approved deposits count from your transfer date and can even restore a missed day.',
  },
]

function PlanSetup({ onCreated }: { onCreated: () => void }) {
  const today = toDateKey()
  const [selected, setSelected] = useState<PlanMonths>(6)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function startPlan() {
    if (submitting) return
    setSubmitting(true)
    setError(null)
    try {
      const plan = await savings.startPlan(selected)
      toast.success('Your savings plan is active', {
        description: `You'll unlock your savings on ${formatDateLong(plan.unlock_date)}.`,
      })
      onCreated()
    } catch (caught) {
      setError(
        caught instanceof ApiError
          ? caught.message
          : 'Something went wrong. Please try again.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <section className="card-surface p-5 sm:p-6">
        <div className="flex items-start gap-3">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-brand/10 text-brand">
            <Target className="size-5" aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-lg font-semibold tracking-tight">Choose your savings plan</h2>
            <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted-foreground">
              Pick how long you&apos;re willing to lock your savings. Your unlock date is set the
              day you start, and you can only have one active plan at a time.
            </p>
          </div>
        </div>

        <div role="radiogroup" aria-label="Plan length" className="mt-6 grid gap-3 md:grid-cols-3">
          {PLAN_OPTIONS.map((months) => {
            const meta = PLAN_META[months]
            const unlock = addMonths(today, months)
            const days = diffDays(today, unlock)
            const active = selected === months
            return (
              <button
                key={months}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => setSelected(months)}
                className={cn(
                  'flex flex-col rounded-2xl border p-5 text-left transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50',
                  active
                    ? 'border-brand bg-brand/6 ring-2 ring-brand/25'
                    : 'border-border bg-card hover:border-brand/35 hover:bg-accent/40',
                )}
              >
                <span className="flex items-center justify-between gap-2">
                  <span className="text-2xl font-semibold tracking-tight">{months} months</span>
                  <span
                    className={cn(
                      'flex size-5 shrink-0 items-center justify-center rounded-full border',
                      active
                        ? 'border-brand bg-brand text-primary-foreground'
                        : 'border-input',
                    )}
                  >
                    {active ? <CircleCheck className="size-4" aria-hidden="true" /> : null}
                  </span>
                </span>
                <span className="mt-1 text-sm font-medium text-muted-foreground">{meta.name}</span>
                <span className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {meta.blurb}
                </span>
                <span className="mt-4 flex items-center gap-1.5 text-xs font-medium text-foreground">
                  <Lock className="size-3.5 text-brand" aria-hidden="true" />
                  Unlocks {formatDateLong(unlock)}
                </span>
                <span className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  {days} days · ₦500 a day builds about {formatNaira(50000 * days)}
                </span>
              </button>
            )
          })}
        </div>

        {error ? (
          <FormAlert className="mt-5">
            <span>{error}</span>
          </FormAlert>
        ) : null}

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
          <Button
            size="lg"
            className="h-11 rounded-xl px-5 text-sm"
            onClick={startPlan}
            disabled={submitting}
          >
            {submitting ? (
              <LoaderCircle className="animate-spin" aria-hidden="true" />
            ) : (
              <Sparkles aria-hidden="true" />
            )}
            {submitting ? 'Starting your plan…' : `Start ${selected}-month plan`}
          </Button>
          <p className="text-xs leading-relaxed text-muted-foreground">
            Nothing is charged now. Make your first deposit once the plan is active.
          </p>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-3" aria-label="How deposits work">
        {HOW_IT_WORKS.map((item) => (
          <div key={item.title} className="card-surface p-5">
            <span className="flex size-9 items-center justify-center rounded-xl bg-brand/10 text-brand">
              <item.icon className="size-[18px]" aria-hidden="true" />
            </span>
            <h3 className="mt-3 text-sm font-semibold">{item.title}</h3>
            <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">{item.copy}</p>
          </div>
        ))}
      </section>
    </div>
  )
}

const WITHDRAWAL_STATUS: Record<Withdrawal['status'], { label: string; className: string }> = {
  pending: { label: 'Being processed', className: 'bg-warning/12 text-warning' },
  paid: { label: 'Paid', className: 'bg-success/10 text-success' },
  rejected: { label: 'Not paid', className: 'bg-destructive/10 text-destructive' },
}

export function SavingsView() {
  const { data: plans, error, mutate } = usePlans()
  const { data: withdrawals } = useWithdrawals()
  const refresh = useRefresh()
  const [depositOpen, setDepositOpen] = useState(false)
  const [resend, setResend] = useState<Deposit | null>(null)
  const [withdrawing, setWithdrawing] = useState<Plan | null>(null)

  // Links elsewhere in the app use ?deposit=1 to open the form straight away.
  const router = useRouter()
  const linked = useSearchParams().get('deposit') === '1'

  const active = plans?.find((plan) => plan.status === 'active')
  const unlocked = plans?.filter((plan) => plan.status === 'unlocked' && plan.total_kobo > 0) ?? []
  const canDeposit = Boolean(plans?.some((plan) => plan.status !== 'withdrawn'))

  const closeDeposit = () => {
    setDepositOpen(false)
    setResend(null)
    if (linked) router.replace('/savings')
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Plan & deposits"
        title="Savings"
        description={
          active
            ? `Your savings are locked until ${formatDateLong(active.unlock_date)}. Every deposit is checked before it counts.`
            : 'Choose a plan, then record each transfer with its receipt.'
        }
        actions={
          canDeposit ? (
            <Button className="h-10 rounded-xl px-4 text-sm" onClick={() => setDepositOpen(true)}>
              <Plus aria-hidden="true" />
              Make a deposit
            </Button>
          ) : undefined
        }
      />

      {error && !plans ? (
        <div className="card-surface flex flex-col items-start gap-3 p-6">
          <h2 className="text-base font-semibold">We couldn&apos;t load your plan</h2>
          <p className="text-sm text-muted-foreground">{error.message}</p>
          <Button variant="outline" className="rounded-xl" onClick={() => void mutate()}>
            Try again
          </Button>
        </div>
      ) : !plans ? (
        <Skeleton className="h-[360px] rounded-3xl" />
      ) : (
        <>
          {unlocked.map((plan) => {
            const pending = withdrawals?.some((item) => item.plan_id === plan.id && item.status === 'pending')
            return (
              <PlanCard
                key={plan.id}
                plan={plan}
                footer={
                  <Button
                    className="h-10 rounded-xl bg-primary-foreground px-4 text-sm text-primary hover:bg-primary-foreground/90"
                    disabled={!withdrawals || pending}
                    onClick={() => setWithdrawing(plan)}
                  >
                    {pending ? 'Withdrawal in progress' : 'Withdraw savings'}
                  </Button>
                }
              />
            )
          })}

          {active ? <PlanCard plan={active} /> : <PlanSetup onCreated={() => void refresh()} />}

          {withdrawals?.length ? (
            <section className="card-surface overflow-hidden" aria-label="Withdrawals">
              <h2 className="border-b border-border px-5 py-4 text-base font-semibold tracking-tight">Withdrawals</h2>
              <ul className="divide-y divide-border">
                {withdrawals.map((item) => (
                  <li key={item.id} className="px-5 py-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm font-semibold tabular-nums">{formatNaira(item.amount_kobo)}</p>
                      <span className={cn('rounded-full px-2.5 py-1 text-xs font-medium', WITHDRAWAL_STATUS[item.status].className)}>
                        {WITHDRAWAL_STATUS[item.status].label}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {item.bank_name} · {item.account_number} · requested {formatDateLong(toDateKey(item.requested_at))}
                      {item.payout_reference ? ` · ref ${item.payout_reference}` : ''}
                    </p>
                    {item.rejection_reason ? <p className="mt-2 text-xs text-destructive">{item.rejection_reason}</p> : null}
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {plans.length > 0 ? <HistoryBrowser onResend={setResend} /> : null}
        </>
      )}

      <DepositDialog open={depositOpen || resend !== null || (linked && canDeposit)} previous={resend} onClose={closeDeposit} />
      <WithdrawDialog plan={withdrawing} onClose={() => setWithdrawing(null)} />
    </div>
  )
}
