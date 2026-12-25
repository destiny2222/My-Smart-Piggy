'use client'

import Link from 'next/link'
import {
  ArrowRight,
  ArrowUpRight,
  CircleCheck,
  Clock,
  Flame,
  Medal,
  Plus,
  Target,
  Users,
} from 'lucide-react'
import useSWR from 'swr'
import { RecentTransactions } from '@/components/dashboard/recent-transactions'
import { PageHeader } from '@/components/shared/page-header'
import { PlanCard } from '@/components/shared/plan-card'
import { UserAvatar } from '@/components/shared/user-avatar'
import { LevelProgress } from '@/components/shared/level-progress'
import { WeekStrip } from '@/components/shared/week-strip'
import { Button, buttonVariants } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { formatNaira, pluralize } from '@/lib/format'
import { MILESTONES } from '@/lib/constants'
import { formatDateLong, greetingForNow, toDateKey } from '@/lib/dates'
import { savings } from '@/lib/piggy/api'
import { useAccount, useDashboard, usePartners, useStreak, useWeekSaved } from '@/lib/piggy/hooks'
import { cn } from '@/lib/utils'

function DashboardSkeleton() {
  return (
    <div className="flex flex-col gap-6" aria-hidden="true">
      <div className="flex flex-col gap-2">
        <Skeleton className="h-4 w-28" />
        <Skeleton className="h-8 w-64 max-w-full" />
        <Skeleton className="h-4 w-96 max-w-full" />
      </div>
      <div className="grid gap-4 lg:grid-cols-12">
        <Skeleton className="h-[340px] rounded-3xl lg:col-span-7" />
        <div className="flex flex-col gap-4 lg:col-span-5">
          <Skeleton className="h-[216px] rounded-2xl" />
          <Skeleton className="h-[156px] rounded-2xl" />
        </div>
      </div>
      <div className="grid gap-4 lg:grid-cols-12">
        <Skeleton className="h-[420px] rounded-2xl lg:col-span-7" />
        <Skeleton className="h-[260px] rounded-2xl lg:col-span-5" />
      </div>
    </div>
  )
}

function NoPlanCard() {
  return (
    <section className="flex h-full min-h-[300px] flex-col justify-between rounded-3xl border border-dashed border-brand/35 bg-card p-6 sm:p-7">
      <div>
        <span className="flex size-11 items-center justify-center rounded-2xl bg-brand/10 text-brand">
          <Target className="size-5" aria-hidden="true" />
        </span>
        <h2 className="mt-5 text-xl font-semibold tracking-tight">Start with a savings plan</h2>
        <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
          Pick 3, 6, or 12 months. Your unlock date is set the day you start, and every
          approved deposit builds toward it.
        </p>
      </div>
      <div className="mt-6 flex flex-wrap items-center gap-3">
        <Link href="/savings" className={cn(buttonVariants({ size: 'lg' }), 'h-10 rounded-xl px-4 text-sm')}>
          Choose a plan
          <ArrowRight aria-hidden="true" />
        </Link>
        <span className="text-xs text-muted-foreground">Deposits from ₦500 a day</span>
      </div>
    </section>
  )
}

export function DashboardView() {
  const { data, error, mutate } = useDashboard()
  const { data: user } = useAccount()
  const { data: streak } = useStreak()
  const { data: partners } = usePartners()
  const { data: recent } = useSWR('recent-deposits', () => savings.history(1))
  const week = useWeekSaved()

  if (!data || !streak || !recent || !week.ready) {
    if (error) {
      return (
        <div className="card-surface flex flex-col items-start gap-3 p-6">
          <h1 className="text-lg font-semibold">We couldn&apos;t load your dashboard</h1>
          <p className="text-sm text-muted-foreground">{error.message}</p>
          <Button variant="outline" className="rounded-xl" onClick={() => void mutate()}>
            Try again
          </Button>
        </div>
      )
    }
    return <DashboardSkeleton />
  }

  const active = data.active_plan
  const plan = active ?? data.withdrawable_plans[0] ?? null
  const partner = partners?.[0]
  const level = data.this_month.level
  const savedToday = streak.saved_today
  const milestone = MILESTONES.find((days) => days > streak.current_count)
  const description = savedToday
    ? 'You have saved today. Come back tomorrow to keep the flame alive.'
    : streak.saved_or_pending_today
      ? "Today's deposit is waiting for review. It counts once approved."
      : 'Make a deposit of ₦500 or more today to keep your Smart Streak alive.'

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow={formatDateLong(toDateKey())}
        title={`${greetingForNow()}, ${user?.name.split(' ')[0] ?? data.username}`}
        description={description}
        actions={
          <>
            <Link
              href="/savings"
              className={cn(
                buttonVariants({ variant: 'outline', size: 'lg' }),
                'h-10 rounded-xl bg-card px-4 text-sm',
              )}
            >
              View savings
            </Link>
            {active ? (
              <Link href="/savings?deposit=1" className={cn(buttonVariants({ size: 'lg' }), 'h-10 rounded-xl px-4 text-sm')}>
                <Plus aria-hidden="true" />
                Save money
              </Link>
            ) : (
              <Link href="/savings" className={cn(buttonVariants({ size: 'lg' }), 'h-10 rounded-xl px-4 text-sm')}>
                Choose a plan
                <ArrowRight aria-hidden="true" />
              </Link>
            )}
          </>
        }
      />

      {data.pending_kobo > 0 ? (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-warning/25 bg-warning/10 px-4 py-3 text-sm">
          <p className="flex items-start gap-2">
            <Clock className="mt-0.5 size-4 shrink-0 text-warning" aria-hidden="true" />
            <span>
              <span className="font-semibold tabular-nums">{formatNaira(data.pending_kobo)}</span> is awaiting review.
            </span>
          </p>
          <Link href="/history" className="rounded-md text-xs font-semibold text-brand outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50">
            See details
          </Link>
        </div>
      ) : null}

      {data.withdrawable_plans.length > 0 ? (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-success/25 bg-success/10 px-4 py-3 text-sm">
          <p>You have unlocked savings ready to withdraw.</p>
          <Link href="/savings" className="text-xs font-semibold text-brand hover:underline">
            Withdraw
          </Link>
        </div>
      ) : null}

      <p className="-mb-2 text-sm text-muted-foreground">
        Total balance <span className="font-semibold text-foreground tabular-nums">{formatNaira(data.balance_kobo)}</span>
      </p>

      <div className="grid gap-4 lg:grid-cols-12">
        <div className="lg:col-span-7">
          {plan ? <PlanCard plan={plan} className="h-full" /> : <NoPlanCard />}
        </div>

        <div className="flex flex-col gap-4 lg:col-span-5">
          <section className="card-surface p-5" aria-label="Smart Streak summary">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <span
                  className={cn(
                    'flex size-11 items-center justify-center rounded-2xl',
                    savedToday
                      ? 'bg-flame text-flame-foreground'
                      : 'bg-flame/12 text-flame-ink',
                  )}
                >
                  <Flame
                    className={cn('size-[22px]', savedToday && 'animate-gentle-pulse')}
                    strokeWidth={2}
                    aria-hidden="true"
                  />
                </span>
                <div>
                  <h2 className="text-sm font-medium text-muted-foreground">Smart Streak</h2>
                  <p className="text-2xl leading-tight font-semibold tracking-tight tabular-nums">
                    {streak.current_count} {pluralize(streak.current_count, 'day')}
                  </p>
                </div>
              </div>
              <Link
                href="/streak"
                className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-brand outline-none hover:bg-brand/6 focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                Details
                <ArrowUpRight className="size-3.5" aria-hidden="true" />
              </Link>
            </div>

            <WeekStrip days={week.days} className="mt-5" />

            <div className="mt-4 flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5 text-xs">
              {savedToday ? (
                <span className="inline-flex items-center gap-1.5 font-medium text-success">
                  <CircleCheck className="size-4" aria-hidden="true" />
                  Saved today — flame is safe
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 font-medium text-warning">
                  <Clock className="size-4" aria-hidden="true" />
                  Not saved today yet
                </span>
              )}
              <span className="text-muted-foreground">
                {milestone
                  ? `${milestone - streak.current_count} ${pluralize(milestone - streak.current_count, 'day')} to the ${milestone}-day milestone`
                  : `Longest streak: ${streak.longest_count} ${pluralize(streak.longest_count, 'day')}`}
              </span>
            </div>
          </section>

          {partner ? (
            <section className="card-surface p-5" aria-label="Smart Streak partner">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm font-medium text-muted-foreground">
                  Smart Connect partner
                </h2>
                <Link
                  href="/connect"
                  className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-brand outline-none hover:bg-brand/6 focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  View
                  <ArrowUpRight className="size-3.5" aria-hidden="true" />
                </Link>
              </div>
              <div className="mt-3 flex items-center gap-3">
                <UserAvatar name={partner.username} className="size-11" />
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold">@{partner.username}</p>
                  <p className="text-xs text-muted-foreground">{partner.saved_today ? 'Saved today' : 'Not saved yet today'}</p>
                </div>
              </div>
              <dl className="mt-4 grid grid-cols-2 gap-3 rounded-xl bg-muted/70 px-3.5 py-3">
                <div>
                  <dt className="text-xs text-muted-foreground">Shared streak</dt>
                  <dd className="mt-0.5 flex items-center gap-1.5 text-lg font-semibold tabular-nums">
                    <Flame className="size-4 text-flame" aria-hidden="true" />
                    {partner.shared_streak} {pluralize(partner.shared_streak, 'day')}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">Their saves this month</dt>
                  <dd className="mt-0.5 text-lg font-semibold tabular-nums">{partner.saved_dates_this_month.length}</dd>
                </div>
              </dl>
            </section>
          ) : (
            <section className="card-surface p-5">
              <div className="flex items-start gap-3">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-brand/10 text-brand">
                  <Users className="size-5" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="text-sm font-semibold">Save with a partner</h2>
                  <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                    Connect with a friend to see each other&apos;s saving days and build a shared
                    streak together.
                  </p>
                </div>
              </div>
              <Link
                href="/connect"
                className={cn(
                  buttonVariants({ variant: 'outline', size: 'lg' }),
                  'mt-4 h-9 w-full rounded-xl bg-card text-sm',
                )}
              >
                Find a partner
              </Link>
            </section>
          )}
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-12">
        <RecentTransactions deposits={recent.data.slice(0, 5)} canDeposit={Boolean(active)} />

        <section className="card-surface p-5 lg:col-span-5" aria-label="Achievement level">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-medium text-muted-foreground">Achievement level</h2>
            <Link href="/reports" className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-brand outline-none hover:bg-brand/6 focus-visible:ring-3 focus-visible:ring-ring/50">
              Reports
              <ArrowUpRight className="size-3.5" aria-hidden="true" />
            </Link>
          </div>
          <div className="mt-3 mb-4 flex items-center gap-3">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-warning/15 text-warning">
              <Medal className="size-5" aria-hidden="true" />
            </span>
            <p className="text-lg leading-tight font-semibold">{level ?? 'No level yet'}</p>
          </div>
          <LevelProgress level={level} totalKobo={data.this_month.total_saved_kobo} />
        </section>
      </div>
    </div>
  )
}
