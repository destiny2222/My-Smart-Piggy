'use client'

import { useState } from 'react'
import Link from 'next/link'
import {
  ChevronLeft,
  ChevronRight,
  Flame,
  Medal,
  Trophy,
  UserPlus,
  Wallet,
} from 'lucide-react'
import useSWR from 'swr'
import { FormAlert } from '@/components/shared/form-alert'
import { PageHeader } from '@/components/shared/page-header'
import { WeekStrip } from '@/components/shared/week-strip'
import { LevelProgress } from '@/components/shared/level-progress'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { addDays, formatDateShort, formatMonthLabel, shiftMonth, toDateKey, weekStart } from '@/lib/dates'
import { formatNaira, pluralize } from '@/lib/format'
import { reports } from '@/lib/piggy/api'
import { useAccount, useStreak, useWeekSaved } from '@/lib/piggy/hooks'

function Stepper({ label, onPrevious, onNext, canPrevious, canNext, what }: {
  label: string
  what: string
  onPrevious: () => void
  onNext: () => void
  canPrevious: boolean
  canNext: boolean
}) {
  return (
    <div className="flex items-center gap-1.5">
      <Button variant="outline" size="icon" className="size-9 rounded-xl bg-card" aria-label={`Previous ${what}`} onClick={onPrevious} disabled={!canPrevious}>
        <ChevronLeft aria-hidden="true" />
      </Button>
      <span className="min-w-36 text-center text-sm font-semibold tabular-nums">{label}</span>
      <Button variant="outline" size="icon" className="size-9 rounded-xl bg-card" aria-label={`Next ${what}`} onClick={onNext} disabled={!canNext}>
        <ChevronRight aria-hidden="true" />
      </Button>
    </div>
  )
}

export function ReportsView() {
  const today = toDateKey()
  const lastWeek = addDays(weekStart(today), -7)
  const [week, setWeek] = useState(lastWeek)
  const [month, setMonth] = useState(today.slice(0, 7))
  const { data: user } = useAccount()
  const weekly = useSWR(['weekly', week], () => reports.weekly(week))
  const champ = useSWR(['champions', week], () => reports.champions(week))
  const monthly = useSWR(['monthly', month], () => reports.monthly(month))
  const myWeek = useWeekSaved(week)
  const { data: monthStreak } = useStreak(month)

  const report = weekly.data
  const race = champ.data
  const summary = monthly.data
  const since = user ? toDateKey(user.created_at) : today
  const isChamp = Boolean(user?.username && race?.champions.includes(user.username))

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Progress"
        title="Reports"
        description="Your week, your partners, the saver of the week, and what you've put away each month."
        actions={
          <Stepper
            what="week"
            label={`${formatDateShort(week)} – ${formatDateShort(addDays(week, 6))}`}
            onPrevious={() => setWeek(addDays(week, -7))}
            onNext={() => setWeek(addDays(week, 7))}
            canPrevious={week > since}
            canNext={week < weekStart(today)}
          />
        }
      />

      {weekly.error && !report ? (
        <FormAlert>
          <span>{weekly.error.message}</span>
        </FormAlert>
      ) : null}

      <div className="grid gap-4 lg:grid-cols-12">
        <section className="card-surface p-5 sm:p-6 lg:col-span-7" aria-label="Weekly report">
          <h2 className="text-base font-semibold tracking-tight">Weekly report</h2>
          {!report || !myWeek.ready ? (
            <Skeleton className="mt-5 h-48 rounded-2xl" />
          ) : (
            <div className="mt-4 grid gap-3">
              <div className="rounded-2xl bg-muted/70 p-4">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-semibold">You</p>
                  <span className="text-xs font-medium text-muted-foreground tabular-nums">
                    {report.days_saved} of {report.out_of} days
                  </span>
                </div>
                <WeekStrip days={myWeek.days} size="sm" className="mt-4" />
              </div>

              {report.partners.map((partner) => (
                <div key={partner.username} className="flex items-center justify-between gap-2 rounded-2xl bg-muted/70 p-4">
                  <p className="truncate text-sm font-semibold">@{partner.username}</p>
                  <span className="shrink-0 text-xs font-medium text-muted-foreground tabular-nums">
                    {partner.days_saved} of {report.out_of} days
                  </span>
                </div>
              ))}

              {report.partners.length === 0 ? (
                <div className="flex flex-col items-start rounded-2xl border border-dashed border-border p-4">
                  <span className="flex size-9 items-center justify-center rounded-xl bg-brand/10 text-brand">
                    <UserPlus className="size-4" aria-hidden="true" />
                  </span>
                  <p className="mt-3 text-sm font-semibold">No partner yet</p>
                  <Link href="/connect" className="mt-2 text-xs font-semibold text-brand hover:underline">
                    Find a partner
                  </Link>
                </div>
              ) : null}
            </div>
          )}
        </section>

        <section className="card-surface p-5 sm:p-6 lg:col-span-5" aria-label="Smart Champ of the Week">
          <div className="flex items-center gap-3">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-warning/15 text-warning">
              <Trophy className="size-5" aria-hidden="true" />
            </span>
            <h2 className="text-base font-semibold tracking-tight">Smart Champ of the Week</h2>
          </div>

          {champ.error && !race ? (
            <p className="mt-5 text-sm text-muted-foreground">{champ.error.message}</p>
          ) : !race ? (
            <Skeleton className="mt-5 h-32 rounded-2xl" />
          ) : race.champions.length === 0 ? (
            <div className="mt-5 rounded-2xl border border-dashed border-border px-4 py-8 text-center">
              <p className="text-sm font-medium">No approved deposits this week</p>
            </div>
          ) : (
            <div className="mt-5 rounded-2xl bg-primary px-5 py-5 text-primary-foreground">
              <p className="text-xs font-medium tracking-[0.12em] text-primary-foreground/60 uppercase">
                {pluralize(race.champions.length, 'Champion', 'Champions')}
              </p>
              <p className="mt-1.5 text-2xl font-semibold tracking-tight break-words">
                {race.champions.map((name) => `@${name}`).join(', ')}
              </p>
              <p className="mt-1 text-sm text-primary-foreground/70">
                {race.days_saved} {pluralize(race.days_saved, 'day')} saved · {race.streak}-day streak
              </p>
              {isChamp ? (
                <p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-flame px-2.5 py-1 text-xs font-semibold text-flame-foreground">
                  <Flame className="size-3.5" aria-hidden="true" />
                  That&apos;s you
                </p>
              ) : null}
            </div>
          )}
          <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
            Most days saved wins. Ties go to the longest streak, and level savers share the title.
          </p>
        </section>
      </div>

      <section className="card-surface p-5 sm:p-6" aria-label="Month summary">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-brand/10 text-brand">
              <Wallet className="size-5" aria-hidden="true" />
            </span>
            <h2 className="text-base font-semibold tracking-tight">Monthly summary</h2>
          </div>
          <Stepper
            what="month"
            label={formatMonthLabel(month)}
            onPrevious={() => setMonth(shiftMonth(month, -1))}
            onNext={() => setMonth(shiftMonth(month, 1))}
            canPrevious={month > since.slice(0, 7)}
            canNext={month < today.slice(0, 7)}
          />
        </div>

        {monthly.error && !summary ? (
          <FormAlert className="mt-5">
            <span>{monthly.error.message}</span>
          </FormAlert>
        ) : !summary ? (
          <Skeleton className="mt-5 h-24 rounded-2xl" />
        ) : (
          <>
            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              {[
                { Icon: Wallet, label: 'Total saved', value: formatNaira(summary.total_saved_kobo) },
                { Icon: Flame, label: 'Saving days', value: monthStreak ? String(monthStreak.calendar.saved_dates.length) : '…' },
                { Icon: Medal, label: 'Achievement level', value: summary.level ?? 'No level yet' },
              ].map(({ Icon, label, value }) => (
                <div key={label} className="rounded-2xl bg-muted/70 px-4 py-4">
                  <p className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Icon className="size-4" aria-hidden="true" />
                    {label}
                  </p>
                  <p className="mt-2 text-2xl font-semibold tracking-tight tabular-nums">{value}</p>
                </div>
              ))}
            </div>
            <div className="mt-5 border-t border-border pt-5">
              <LevelProgress level={summary.level} totalKobo={summary.total_saved_kobo} />
            </div>
          </>
        )}
      </section>
    </div>
  )
}
