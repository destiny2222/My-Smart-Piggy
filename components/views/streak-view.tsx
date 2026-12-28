'use client'

import { useState } from 'react'
import Link from 'next/link'
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  CircleCheck,
  Clock,
  Flame,
  LoaderCircle,
  Lock,
  RotateCcw,
  Trophy,
} from 'lucide-react'
import { toast } from 'sonner'
import { FormAlert } from '@/components/shared/form-alert'
import { PageHeader } from '@/components/shared/page-header'
import { WeekStrip } from '@/components/shared/week-strip'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Skeleton } from '@/components/ui/skeleton'
import { MILESTONES } from '@/lib/constants'
import {
  formatDateLong,
  formatDateShort,
  formatMonthLabel,
  monthBounds,
  shiftMonth,
  toDateKey,
  weekdayIndexMon,
} from '@/lib/dates'
import { pluralize } from '@/lib/format'
import { streaks } from '@/lib/piggy/api'
import { useAccount, usePlans, useRefresh, useSavedDates, useStreak, useWeekSaved } from '@/lib/piggy/hooks'
import { PLAN_MONTH_DAYS, planMonths } from '@/lib/piggy/plan-months'
import { useSubmit } from '@/lib/piggy/use-form'
import { cn } from '@/lib/utils'

type CalendarDayState = 'saved' | 'missed' | 'today' | 'future' | 'outside' | 'ended'

interface CalendarCell {
  date: string
  day: number
  state: CalendarDayState
}

function dayState(date: string, saved: string[], since: string, end?: string): CalendarDayState {
  const today = toDateKey()
  if (saved.includes(date)) return 'saved'
  if (end && date > end) return 'ended'
  if (date > today) return 'future'
  if (date === today) return 'today'
  return date < since ? 'outside' : 'missed'
}

/** Pads the start so each date sits under its weekday, Monday first. */
function withBlanks(cells: CalendarCell[]) {
  return [...Array.from({ length: weekdayIndexMon(cells[0].date) }, () => null), ...cells]
}

/** A calendar month, for customers with no plan yet. Days before they joined aren't missed. */
function monthCells(month: string, saved: string[], since: string) {
  const length = Number(monthBounds(month).end.slice(8))
  return withBlanks(
    Array.from({ length }, (_, index) => {
      const date = `${month}-${String(index + 1).padStart(2, '0')}`
      return { date, day: index + 1, state: dayState(date, saved, since) }
    }),
  )
}

const WEEKDAY_HEADERS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

const DAY_STYLES: Record<CalendarDayState, string> = {
  saved: 'bg-flame text-flame-foreground font-semibold',
  missed: 'bg-muted text-muted-foreground',
  today: 'border-2 border-dashed border-primary/50 bg-card font-semibold text-primary',
  future: 'border border-dashed border-border text-muted-foreground/55',
  outside: 'text-muted-foreground/35',
  ended: 'text-muted-foreground/35',
}

const DAY_LABELS: Record<CalendarDayState, string> = {
  saved: 'saved',
  missed: 'missed',
  today: 'today, not saved yet',
  future: 'upcoming',
  outside: 'before you joined',
  ended: 'after your plan ends',
}

function StreakSkeleton() {
  return (
    <div className="flex flex-col gap-4" aria-hidden="true">
      <div className="grid gap-4 lg:grid-cols-12">
        <Skeleton className="h-[360px] rounded-3xl lg:col-span-5" />
        <Skeleton className="h-[360px] rounded-2xl lg:col-span-7" />
      </div>
      <Skeleton className="h-[420px] rounded-2xl" />
    </div>
  )
}

export function StreakView() {
  const refresh = useRefresh()
  const thisMonth = toDateKey().slice(0, 7)
  const [month, setMonth] = useState(thisMonth)
  const [resetOpen, setResetOpen] = useState(false)
  const { submitting: resetting, error: resetError, submit, reset } = useSubmit()

  const { data: streak, error, mutate } = useStreak()
  const { data: shown } = useStreak(month)
  const { data: user } = useAccount()
  const { data: plans, error: plansError, mutate: retryPlans } = usePlans()
  // Null follows the month that contains today.
  const [picked, setPicked] = useState<number | null>(null)

  const today = toDateKey()
  const periods = planMonths(plans ?? [])
  const startedCount = periods.filter((item) => item.dates[0] <= today).length
  const index = Math.min(picked ?? Math.max(0, startedCount - 1), periods.length - 1)
  const period = periods[index]
  const {
    data: periodSaved,
    error: periodError,
    isLoading: periodLoading,
    mutate: retryPeriod,
  } = useSavedDates([
    ...new Set(period?.dates.filter((date) => date <= today).map((date) => date.slice(0, 7))),
  ])
  const week = useWeekSaved()

  function handleReset() {
    void submit(async () => {
      await streaks.reset()
      setResetOpen(false)
      await refresh()
      toast.success('Streak history cleared', { description: 'Your next approved deposit starts a fresh streak.' })
    })
  }

  if (!streak || !shown || !user || !plans || !week.ready) {
    return (
      <div className="flex flex-col gap-6">
        <PageHeader
          eyebrow="Daily consistency"
          title="Smart Streak"
          description="One approved deposit of ₦500 or more keeps a day lit. Miss a day and the flame goes out."
        />
        {error || plansError ? (
          <div className="card-surface flex flex-col items-start gap-3 p-6">
            <h2 className="text-base font-semibold">We couldn&apos;t load your streak</h2>
            <p className="text-sm text-muted-foreground">{(error ?? plansError)?.message}</p>
            <Button
              variant="outline"
              className="rounded-xl"
              onClick={() => {
                void mutate()
                void retryPlans()
              }}
            >
              Try again
            </Button>
          </div>
        ) : (
          <StreakSkeleton />
        )}
      </div>
    )
  }

  const savedToday = streak.saved_today
  const current = streak.current_count
  const calendarMonth = shown.calendar.month
  const since = toDateKey(user.created_at)
  const cells: (CalendarCell | null)[] = period
    ? withBlanks(
        period.dates.map((date, day) => ({
          date,
          day: day + 1,
          state: dayState(date, periodSaved ?? [], since, period.plan.unlock_date),
        })),
      )
    : monthCells(calendarMonth, shown.calendar.saved_dates, since)
  const title = period
    ? `Month ${period.number} of ${period.plan.plan_months}`
    : formatMonthLabel(calendarMonth)
  const canGoBack = period ? index > 0 : calendarMonth > since.slice(0, 7)
  const canGoForward = period ? index < startedCount - 1 : calendarMonth < thisMonth
  const move = (step: number) =>
    period ? setPicked(index + step) : setMonth(shiftMonth(calendarMonth, step))
  const savedThisWeek = week.days.filter((day) => day.saved).length
  const reachedCount = MILESTONES.filter((days) => streak.longest_count >= days).length
  const historyExists = streak.longest_count > 0 || streak.calendar.saved_dates.length > 0

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Daily consistency"
        title="Smart Streak"
        description="One approved deposit of ₦500 or more keeps a day lit. Pending deposits count from your transfer date once approved, so a slow review never breaks a valid streak."
        actions={
          <Button
            variant="outline"
            className="h-10 rounded-xl bg-card px-4 text-sm"
            onClick={() => {
              reset()
              setResetOpen(true)
            }}
            disabled={!historyExists}
          >
            <RotateCcw aria-hidden="true" />
            Reset streak
          </Button>
        }
      />

      <div className="grid gap-4 lg:grid-cols-12">
        <section
          className="relative overflow-hidden rounded-3xl bg-primary p-6 text-primary-foreground shadow-[0_24px_50px_-30px_rgb(14_70_50/0.6)] sm:p-7 lg:col-span-5"
          aria-label="Current streak"
        >
          <Flame
            className="pointer-events-none absolute -right-6 -bottom-8 size-56 opacity-[0.08]"
            strokeWidth={1.2}
            aria-hidden="true"
          />
          <div className="relative z-10 flex h-full flex-col">
            <p className="text-xs font-semibold tracking-[0.14em] text-primary-foreground/60 uppercase">
              Current Smart Streak
            </p>
            <div className="mt-4 flex items-end gap-4">
              <span
                className={cn(
                  'flex size-16 shrink-0 items-center justify-center rounded-2xl',
                  savedToday
                    ? 'bg-flame text-flame-foreground'
                    : 'bg-primary-foreground/10 text-flame',
                )}
              >
                <Flame
                  className={cn('size-8', savedToday && 'animate-gentle-pulse')}
                  strokeWidth={2}
                  aria-hidden="true"
                />
              </span>
              <div>
                <p className="text-6xl leading-none font-semibold tracking-tight tabular-nums">
                  {current}
                </p>
                <p className="mt-1.5 text-sm text-primary-foreground/70">
                  {pluralize(current, 'day')} in a row
                </p>
              </div>
            </div>

            <div className="mt-6 rounded-2xl bg-primary-foreground/8 p-4 text-sm leading-relaxed">
              {savedToday ? (
                <p className="flex items-start gap-2.5">
                  <CircleCheck
                    className="mt-0.5 size-4 shrink-0 text-primary-foreground"
                    aria-hidden="true"
                  />
                  <span>Today is saved. The flame is safe until midnight.</span>
                </p>
              ) : (
                <p className="flex items-start gap-2.5">
                  <Clock className="mt-0.5 size-4 shrink-0 text-flame" aria-hidden="true" />
                  <span>
                    {streak.saved_or_pending_today
                      ? "Today's deposit is waiting for review. It counts once approved."
                      : current > 0
                      ? `Today isn't saved yet. Make an approved deposit today to keep your ${current}-day streak alive.`
                      : 'Today isn\u2019t saved yet. An approved deposit of ₦500 or more starts a new streak.'}
                  </span>
                </p>
              )}
            </div>

            {!savedToday ? (
              <Link
                href="/savings?deposit=1"
                className="mt-4 inline-flex h-10 items-center justify-center gap-2 self-start rounded-xl bg-primary-foreground px-4 text-sm font-medium text-primary transition-colors outline-none hover:bg-primary-foreground/90 focus-visible:ring-3 focus-visible:ring-primary-foreground/40"
              >
                Make a deposit
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            ) : null}

            <dl className="mt-auto grid grid-cols-2 gap-3 pt-6">
              <div className="rounded-2xl bg-primary-foreground/8 px-4 py-3">
                <dt className="text-xs text-primary-foreground/60">Longest streak</dt>
                <dd className="mt-0.5 text-2xl font-semibold tabular-nums">
                  {streak.longest_count}{' '}
                  <span className="text-sm font-normal text-primary-foreground/70">{pluralize(streak.longest_count, 'day')}</span>
                </dd>
              </div>
              <div className="rounded-2xl bg-primary-foreground/8 px-4 py-3">
                <dt className="text-xs text-primary-foreground/60">Days saved</dt>
                <dd className="mt-0.5 text-2xl font-semibold tabular-nums">
                  {streak.calendar.saved_dates.length}{' '}
                  <span className="text-sm font-normal text-primary-foreground/70">this month</span>
                </dd>
              </div>
            </dl>
          </div>
        </section>

        <section className="card-surface p-5 sm:p-6 lg:col-span-7" aria-label="This week and milestones">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-semibold tracking-tight">This week</h2>
            <span className="text-xs text-muted-foreground tabular-nums">
              {savedThisWeek} of {week.daysElapsed} days saved
            </span>
          </div>
          <WeekStrip days={week.days} className="mt-5" />

          <div className="mt-6 border-t border-border pt-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-semibold tracking-tight">Milestones</h2>
              <span className="text-xs text-muted-foreground tabular-nums">
                {reachedCount} of {MILESTONES.length} reached
              </span>
            </div>
            <ol className="mt-4 grid gap-2.5 sm:grid-cols-2">
              {MILESTONES.map((days) => {
                const reached = streak.longest_count >= days
                return (
                  <li
                    key={days}
                    className={cn(
                      'flex items-center gap-3 rounded-xl border px-3.5 py-3',
                      reached ? 'border-warning/30 bg-warning/8' : 'border-border bg-card',
                    )}
                  >
                    <span
                      className={cn(
                        'flex size-9 shrink-0 items-center justify-center rounded-xl',
                        reached ? 'bg-warning/15 text-warning' : 'bg-muted text-muted-foreground',
                      )}
                    >
                      {reached ? <Trophy className="size-[18px]" aria-hidden="true" /> : <Lock className="size-4" aria-hidden="true" />}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold">{days}-day streak</p>
                      <p className="text-xs text-muted-foreground">
                        {reached ? 'Reached' : current > 0 ? `${days - current} more to go` : `${days} days in a row to earn it`}
                      </p>
                    </div>
                  </li>
                )
              })}
            </ol>
          </div>
        </section>
      </div>

      <section className="card-surface p-5 sm:p-6" aria-label="Saving calendar">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold tracking-tight">Saving calendar</h2>
            <p className="mt-0.5 max-w-md text-xs leading-relaxed text-muted-foreground">
              Every day with an approved deposit of ₦500 or more is filled in flame.
              {period
                ? ` Each plan month is ${PLAN_MONTH_DAYS} days, counted from the day your plan started.`
                : ''}
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            <Button
              variant="outline"
              size="icon"
              className="size-9 rounded-xl bg-card"
              aria-label="Previous month"
              onClick={() => move(-1)}
              disabled={!canGoBack}
            >
              <ChevronLeft aria-hidden="true" />
            </Button>
            <span className="min-w-36 text-center text-sm font-semibold tabular-nums">
              {title}
              {period ? (
                <span className="block text-xs font-normal text-muted-foreground">
                  {formatDateShort(period.dates[0])} – {formatDateLong(period.dates[PLAN_MONTH_DAYS - 1])}
                </span>
              ) : null}
            </span>
            <Button
              variant="outline"
              size="icon"
              className="size-9 rounded-xl bg-card"
              aria-label="Next month"
              onClick={() => move(1)}
              disabled={!canGoForward}
            >
              <ChevronRight aria-hidden="true" />
            </Button>
          </div>
        </div>

        <ul className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted-foreground">
          <li className="flex items-center gap-1.5">
            <span className="size-3 rounded-[4px] bg-flame" aria-hidden="true" />
            Saved day
          </li>
          <li className="flex items-center gap-1.5">
            <span className="size-3 rounded-[4px] bg-muted" aria-hidden="true" />
            Missed day
          </li>
          <li className="flex items-center gap-1.5">
            <span
              className="size-3 rounded-[4px] border-2 border-dashed border-primary/50"
              aria-hidden="true"
            />
            Today
          </li>
          <li className="flex items-center gap-1.5">
            <span
              className="size-3 rounded-[4px] border border-dashed border-border"
              aria-hidden="true"
            />
            Upcoming
          </li>
        </ul>

        {period && periodError ? (
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <p className="text-sm text-muted-foreground">{periodError.message}</p>
            <Button variant="outline" className="rounded-xl" onClick={() => void retryPeriod()}>
              Try again
            </Button>
          </div>
        ) : null}

        <div
          className={cn('mt-5 grid grid-cols-7 gap-1.5 sm:gap-2', period && periodLoading && 'animate-pulse')}
          aria-busy={period ? periodLoading : false}
        >
          {WEEKDAY_HEADERS.map((label) => (
            <div
              key={label}
              className="pb-1 text-center text-[11px] font-medium text-muted-foreground"
            >
              {label}
            </div>
          ))}
          {cells.map((cell, index) =>
            cell ? (
              <div
                key={cell.date}
                role="img"
                aria-label={`${period ? `Day ${cell.day}, ` : ''}${formatDateLong(cell.date)}: ${DAY_LABELS[cell.state]}`}
                className={cn('flex aspect-square flex-col items-center justify-center rounded-xl text-sm tabular-nums', DAY_STYLES[cell.state])}
              >
                {cell.day}
                {period ? (
                  <span className="text-[9px] leading-tight font-normal whitespace-nowrap opacity-75 sm:text-[11px]">
                    {formatDateShort(cell.date)}
                  </span>
                ) : null}
              </div>
            ) : (
              <div key={`blank-${index}`} className="aspect-square" aria-hidden="true" />
            ),
          )}
        </div>

      </section>

      <Dialog open={resetOpen} onOpenChange={setResetOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Reset your Smart Streak?</DialogTitle>
            <DialogDescription>
              This clears what you can see of your streak history: the current and longest
              streaks, saved days, calendar, milestones, and achievement level. Your savings
              balance and deposit history are not affected.
            </DialogDescription>
          </DialogHeader>
          {resetError ? (
            <FormAlert>
              <span>{resetError}</span>
            </FormAlert>
          ) : null}
          <DialogFooter>
            <Button
              variant="outline"
              className="h-10 rounded-xl bg-card px-4 text-sm"
              onClick={() => setResetOpen(false)}
              disabled={resetting}
            >
              Keep my streak
            </Button>
            <Button
              variant="destructive"
              className="h-10 rounded-xl px-4 text-sm"
              onClick={handleReset}
              disabled={resetting}
            >
              {resetting ? (
                <LoaderCircle className="animate-spin" aria-hidden="true" />
              ) : (
                <RotateCcw aria-hidden="true" />
              )}
              {resetting ? 'Resetting…' : 'Reset streak'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
