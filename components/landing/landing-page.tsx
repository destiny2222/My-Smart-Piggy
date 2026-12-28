'use client'

import { useSyncExternalStore } from 'react'
import Link from 'next/link'
import { motion, MotionConfig } from 'framer-motion'
import {
  ArrowRight,
  BadgeCheck,
  CalendarClock,
  Check,
  Flame,
  Lock,
  Medal,
  PiggyBank,
  ShieldCheck,
  Target,
  Trophy,
  Users,
  Wallet,
} from 'lucide-react'
import { Logo } from '@/components/brand/logo'
import { buttonVariants } from '@/components/ui/button'
import { addDays, addMonths, diffDays, formatDateLong, toDateKey } from '@/lib/dates'
import { formatNaira } from '@/lib/format'
import { hasSession } from '@/lib/piggy/client'
import { cn } from '@/lib/utils'

const EASE = [0.22, 1, 0.36, 1] as const
const VIEWPORT = { once: true, amount: 0.2 } as const

const PRIMARY_BUTTON = cn(buttonVariants({ size: 'lg' }), 'h-11 rounded-xl px-5 text-sm')
const OUTLINE_BUTTON = cn(
  buttonVariants({ variant: 'outline', size: 'lg' }),
  'h-11 rounded-xl border-border bg-card px-5 text-sm',
)

const STEPS = [
  {
    icon: Target,
    title: 'Pick a plan',
    copy: 'Choose 3, 6, or 12 months. Your unlock date is fixed the day you start — savings stay locked until then.',
  },
  {
    icon: Wallet,
    title: 'Transfer and upload your receipt',
    copy: 'Send ₦500 or more to the Smart Piggy account, then submit the amount, transfer date, bank reference, and receipt.',
  },
  {
    icon: Flame,
    title: 'Keep your streak alive',
    copy: 'A reviewer checks your receipt and the day lights up. One approved deposit a day keeps your Smart Streak burning.',
  },
  {
    icon: Trophy,
    title: 'Unlock on your date',
    copy: 'Chase milestones, climb achievement levels, and watch your balance build toward unlock day.',
  },
]

const SAMPLE_WEEK: { label: string; state: 'saved' | 'today' | 'future' }[] = [
  { label: 'M', state: 'saved' },
  { label: 'T', state: 'saved' },
  { label: 'W', state: 'saved' },
  { label: 'T', state: 'saved' },
  { label: 'F', state: 'saved' },
  { label: 'S', state: 'today' },
  { label: 'S', state: 'future' },
]

const PLAN_CARDS = [
  {
    months: 3,
    name: 'Short sprint',
    blurb: 'A quarter to prove the habit.',
    exampleKobo: 50000 * 91,
  },
  {
    months: 6,
    name: 'Steady habit',
    blurb: 'Half a year of daily deposits.',
    exampleKobo: 50000 * 183,
    featured: true,
  },
  {
    months: 12,
    name: 'Full year',
    blurb: 'A full year, one day at a time.',
    exampleKobo: 50000 * 365,
  },
]

const SAMPLE_LEADERS = [
  { rank: 1, username: 'ifeanyi05', days: '5 / 5', streak: 30 },
  { rank: 2, username: 'sarah01', days: '5 / 5', streak: 6 },
  { rank: 3, username: 'joy02', days: '5 / 5', streak: 12 },
]

function HeroMock() {
  const today = toDateKey()
  const start = addDays(today, -57)
  const unlock = addMonths(start, 6)
  const totalDays = diffDays(start, unlock)
  const targetKobo = totalDays * 100_000
  const approvedKobo = 5_650_000 // ₦56,500
  const savedPct = Math.min(100, Math.round((approvedKobo / targetKobo) * 100))
  const daysLeft = Math.max(0, diffDays(today, unlock))

  return (
    <figure className="relative mx-auto w-full max-w-[460px]">
      <div aria-hidden="true">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: EASE }}
          className="relative overflow-hidden rounded-[28px] bg-primary p-6 text-primary-foreground shadow-[0_28px_60px_-28px_rgb(14_70_50/0.55)] sm:p-7"
        >
          <PiggyBank
            className="pointer-events-none absolute -right-8 -bottom-10 size-56 opacity-[0.09]"
            strokeWidth={1.2}
          />
          <div className="relative z-10">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="flex size-9 items-center justify-center rounded-xl bg-primary-foreground/12">
                  <Wallet className="size-[18px]" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-sm font-medium">Smart Saver Plan</p>
                  <p className="text-xs text-primary-foreground/65">6-month plan · Active</p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-foreground/12 px-2.5 py-1 text-[11px] font-medium">
                <Lock className="size-3" aria-hidden="true" />
                Locked
              </span>
            </div>

            <p className="mt-6 text-xs font-medium tracking-[0.1em] text-primary-foreground/60 uppercase">
              Total savings
            </p>
            <p className="mt-1 text-[32px] leading-none font-semibold tracking-tight tabular-nums sm:text-[40px]">
              {formatNaira(approvedKobo)}
            </p>
            <p className="mt-2 text-sm text-primary-foreground/70">
              of {formatNaira(targetKobo)} plan target
            </p>

            <div className="mt-4 h-2 overflow-hidden rounded-full bg-primary-foreground/15">
              <motion.div
                className="h-full rounded-full bg-primary-foreground"
                initial={{ width: 0 }}
                animate={{ width: `${savedPct}%` }}
                transition={{ duration: 0.75, delay: 0.2, ease: EASE }}
              />
            </div>
            <div className="mt-2 flex justify-between text-xs text-primary-foreground/65">
              <span>{savedPct}% saved</span>
              <span>{daysLeft} days to unlock</span>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3 border-t border-primary-foreground/12 pt-4">
              <div>
                <p className="text-xs text-primary-foreground/55">Started</p>
                <p className="mt-0.5 text-sm font-medium">{formatDateLong(start)}</p>
              </div>
              <div>
                <p className="text-xs text-primary-foreground/55">Unlocks</p>
                <p className="mt-0.5 text-sm font-medium">{formatDateLong(unlock)}</p>
              </div>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.14, ease: EASE }}
          className="relative z-10 -mt-5 ml-auto w-[86%] rounded-2xl border border-border bg-card p-4 shadow-[0_20px_44px_-22px_rgb(14_40_30/0.4)] sm:p-5"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="flex size-10 items-center justify-center rounded-xl bg-flame/12 text-flame-ink">
                <Flame className="size-5" aria-hidden="true" />
              </span>
              <div>
                <p className="text-xs text-muted-foreground">Smart Streak</p>
                <p className="text-xl leading-tight font-semibold tabular-nums">6 days</p>
              </div>
            </div>
            <span className="rounded-full bg-success/10 px-2.5 py-1 text-[11px] font-medium text-success">
              Saved today
            </span>
          </div>
          <ol className="mt-4 grid grid-cols-7 gap-1 sm:gap-1.5">
            {SAMPLE_WEEK.map((day, index) => (
              <li key={index} className="flex flex-col items-center gap-1.5">
                <span className="text-[11px] font-medium text-muted-foreground">{day.label}</span>
                <span
                  className={cn(
                    'flex size-7 items-center justify-center rounded-lg text-xs font-semibold tabular-nums sm:size-8',
                    day.state === 'saved' && 'bg-flame text-flame-foreground',
                    day.state === 'today' && 'border-2 border-dashed border-primary/45 text-primary',
                    day.state === 'future' && 'border border-dashed border-border text-muted-foreground/60',
                  )}
                >
                  {day.state === 'saved' ? (
                    <Flame className="size-3.5" aria-hidden="true" />
                  ) : index + 1}
                </span>
              </li>
            ))}
          </ol>
          <p className="mt-3 text-xs text-muted-foreground">1 day to your 7-day milestone</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.24, ease: EASE }}
          className="relative z-20 -mt-3 mr-auto flex w-fit items-center gap-2.5 rounded-2xl border border-border bg-card px-3.5 py-3 shadow-[0_16px_36px_-18px_rgb(14_40_30/0.4)]"
        >
          <span className="flex size-9 items-center justify-center rounded-full bg-flame/12 text-sm font-semibold text-flame-ink">
            J
          </span>
          <div>
            <p className="text-[11px] text-muted-foreground">Partner saved today</p>
            <p className="text-sm font-semibold">@joy02 · shared streak 6</p>
          </div>
        </motion.div>
      </div>
      <figcaption className="sr-only">
        Sample Smart Piggy dashboard: a 6-month plan with ₦56,500 saved toward its target, a
        6-day Smart Streak, and a partner who saved today.
      </figcaption>
    </figure>
  )
}

// Rechecks when another tab signs in or out, and when the visitor returns to this one.
function watchSession(onChange: () => void) {
  window.addEventListener('storage', onChange)
  document.addEventListener('visibilitychange', onChange)
  return () => {
    window.removeEventListener('storage', onChange)
    document.removeEventListener('visibilitychange', onChange)
  }
}

export function LandingPage() {
  // The server cannot see the token, so the page starts signed out.
  const signedIn = useSyncExternalStore(watchSession, hasSession, () => false)

  return (
    <MotionConfig reducedMotion="user">
    <div className="min-h-svh overflow-x-clip bg-background">
      <header className="sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-3 px-4 sm:px-8">
          <Logo href="/" />
          <nav
            aria-label="Primary"
            className="hidden items-center gap-7 text-sm text-muted-foreground md:flex"
          >
            <a href="#how-it-works" className="transition-colors hover:text-foreground">
              How it works
            </a>
            <a href="#features" className="transition-colors hover:text-foreground">
              Features
            </a>
            <a href="#plans" className="transition-colors hover:text-foreground">
              Plans
            </a>
          </nav>
          <div className="flex items-center gap-2">
            {signedIn ? (
              <Link href="/dashboard" className={cn(PRIMARY_BUTTON, 'h-10 px-4')}>
                Dashboard
              </Link>
            ) : (
              <>
                <Link
                  href="/sign-in"
                  className={cn(
                    buttonVariants({ variant: 'ghost', size: 'lg' }),
                    'hidden h-10 rounded-xl px-4 text-sm sm:inline-flex',
                  )}
                >
                  Sign in
                </Link>
                <Link href="/sign-up" className={cn(PRIMARY_BUTTON, 'h-10 px-4')}>
                  Start saving
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main>
        <section className="relative overflow-hidden">
          <div className="mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-10 px-4 pt-10 pb-14 sm:px-8 sm:pt-14 sm:pb-16 lg:grid-cols-[minmax(0,1.02fr)_minmax(0,0.98fr)] lg:gap-10 lg:pt-24 lg:pb-24">
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: EASE }}
              className="min-w-0"
            >
              <p className="inline-flex max-w-full items-center gap-2 rounded-full border border-brand/20 bg-brand/6 px-3.5 py-1.5 text-xs font-medium text-brand">
                <Flame className="size-3.5 shrink-0" aria-hidden="true" />
                Daily savings, verified and shared
              </p>
              <h1 className="mt-5 text-[34px] leading-[1.06] font-semibold tracking-tight text-balance sm:text-5xl lg:text-[58px]">
                Save a little every day. Watch your streak catch fire.
              </h1>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-muted-foreground text-pretty sm:text-lg">
                Smart Piggy turns small daily transfers into a locked savings plan — with a
                streak you can see, a partner who keeps you honest, and milestones worth
                chasing.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                <Link
                  href={signedIn ? '/dashboard' : '/sign-up'}
                  className={cn(PRIMARY_BUTTON, 'h-12 px-6 text-[15px]')}
                >
                  {signedIn ? 'Go to your dashboard' : 'Start saving from ₦500'}
                  <ArrowRight aria-hidden="true" />
                </Link>
                {signedIn ? null : (
                  <Link href="/sign-in" className={cn(OUTLINE_BUTTON, 'h-12 px-6 text-[15px]')}>
                    Sign in
                  </Link>
                )}
              </div>
              <ul className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted-foreground">
                <li className="flex items-center gap-2">
                  <Check className="size-4 text-brand" aria-hidden="true" />
                  No card needed
                </li>
                <li className="flex items-center gap-2">
                  <Check className="size-4 text-brand" aria-hidden="true" />
                  Minimum deposit ₦500
                </li>
                <li className="flex items-center gap-2">
                  <Check className="size-4 text-brand" aria-hidden="true" />
                  3, 6 or 12-month plans
                </li>
              </ul>
            </motion.div>
            <HeroMock />
          </div>
        </section>

        <section id="how-it-works" className="scroll-mt-20 border-t border-border/70 bg-card/50">
          <div className="mx-auto w-full max-w-6xl px-5 py-16 sm:px-8 lg:py-24">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={VIEWPORT}
              transition={{ duration: 0.4, ease: EASE }}
            >
              <p className="text-xs font-semibold tracking-[0.14em] text-brand uppercase">
                How it works
              </p>
              <div className="mt-3 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                <h2 className="max-w-xl text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
                  Four small moves, repeated daily.
                </h2>
                <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
                  No trading, no jargon. You transfer, you upload proof, a human approves it,
                  and your streak grows.
                </p>
              </div>
            </motion.div>
            <ol className="mt-12 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
              {STEPS.map((step, index) => (
                <motion.li
                  key={step.title}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={VIEWPORT}
                  transition={{ duration: 0.4, delay: index * 0.06, ease: EASE }}
                  className="border-t border-border pt-6"
                >
                  <div className="flex items-center justify-between">
                    <span className="flex size-10 items-center justify-center rounded-xl bg-brand/10 text-brand">
                      <step.icon className="size-5" aria-hidden="true" />
                    </span>
                    <span className="font-mono text-xs text-muted-foreground">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                  </div>
                  <h3 className="mt-4 text-base font-semibold tracking-tight">{step.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{step.copy}</p>
                </motion.li>
              ))}
            </ol>
          </div>
        </section>

        <section id="features" className="scroll-mt-20">
          <div className="mx-auto w-full max-w-6xl px-5 py-16 sm:px-8 lg:py-24">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={VIEWPORT}
              transition={{ duration: 0.4, ease: EASE }}
            >
              <p className="text-xs font-semibold tracking-[0.14em] text-brand uppercase">
                Built to keep you saving
              </p>
              <h2 className="mt-3 max-w-2xl text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
                A savings habit, with receipts.
              </h2>
            </motion.div>

            <div className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              <motion.article
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={VIEWPORT}
                whileHover={{ y: -2 }}
                transition={{ duration: 0.4, ease: EASE }}
                className="card-surface flex flex-col p-6 lg:col-span-2"
              >
                <span className="flex size-10 items-center justify-center rounded-xl bg-flame/12 text-flame-ink">
                  <Flame className="size-5" aria-hidden="true" />
                </span>
                <h3 className="mt-4 text-lg font-semibold tracking-tight">Smart Streak</h3>
                <p className="mt-2 max-w-lg text-sm leading-relaxed text-muted-foreground">
                  One approved deposit of ₦500 or more keeps your day lit. Miss a day and the
                  flame goes out — approved deposits count from the day you made the transfer,
                  so a slow review never breaks a valid streak.
                </p>
                <ol className="mt-6 grid max-w-md grid-cols-7 gap-1.5 sm:gap-2" aria-hidden="true">
                  {SAMPLE_WEEK.map((day, index) => (
                    <li key={index} className="flex flex-col items-center gap-1.5">
                      <span className="text-[11px] font-medium text-muted-foreground">
                        {day.label}
                      </span>
                      <span
                        className={cn(
                          'flex h-9 w-full items-center justify-center rounded-xl text-sm font-semibold sm:h-11',
                          day.state === 'saved' && 'bg-flame text-flame-foreground',
                          day.state === 'today' && 'border-2 border-dashed border-primary/45 text-primary',
                          day.state === 'future' && 'border border-dashed border-border text-muted-foreground/60',
                        )}
                      >
                        {day.state === 'saved' ? (
                          <Flame className="size-4" aria-hidden="true" />
                        ) : (
                          index + 1
                        )}
                      </span>
                    </li>
                  ))}
                </ol>
              </motion.article>

              <motion.article
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={VIEWPORT}
                whileHover={{ y: -2 }}
                transition={{ duration: 0.4, delay: 0.05, ease: EASE }}
                className="card-surface flex flex-col p-6"
              >
                <span className="flex size-10 items-center justify-center rounded-xl bg-brand/10 text-brand">
                  <Users className="size-5" aria-hidden="true" />
                </span>
                <h3 className="mt-4 text-lg font-semibold tracking-tight">Smart Connect</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  Team up with a partner to see each other&apos;s saving days, current streaks,
                  and a shared streak. Amounts stay private — only consistency is shared.
                </p>
                <div className="mt-6 flex items-center gap-3 rounded-xl bg-muted/70 px-3.5 py-3">
                  <span className="flex size-9 items-center justify-center rounded-full bg-flame/12 text-sm font-semibold text-flame-ink">
                    J
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">@joy02 saved today</p>
                    <p className="text-xs text-muted-foreground">Shared streak · 6 days</p>
                  </div>
                  <Flame className="ml-auto size-5 shrink-0 text-flame" aria-hidden="true" />
                </div>
              </motion.article>

              <motion.article
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={VIEWPORT}
                whileHover={{ y: -2 }}
                transition={{ duration: 0.4, delay: 0.05, ease: EASE }}
                className="card-surface flex flex-col p-6"
              >
                <span className="flex size-10 items-center justify-center rounded-xl bg-warning/15 text-warning">
                  <Trophy className="size-5" aria-hidden="true" />
                </span>
                <h3 className="mt-4 text-lg font-semibold tracking-tight">Smart Champ of the Week</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  The saver with the most days saved each week takes the crown. Ties go to the
                  longest current streak.
                </p>
                <ol className="mt-6 flex flex-col gap-2">
                  {SAMPLE_LEADERS.map((leader) => (
                    <li
                      key={leader.username}
                      className="flex items-center gap-3 rounded-xl border border-border px-3 py-2 text-sm"
                    >
                      <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-muted font-mono text-xs font-semibold text-muted-foreground">
                        {leader.rank}
                      </span>
                      <span className="min-w-0 flex-1 truncate font-medium">@{leader.username}</span>
                      <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
                        {leader.days} days
                      </span>
                    </li>
                  ))}
                </ol>
              </motion.article>

              <motion.article
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={VIEWPORT}
                whileHover={{ y: -2 }}
                transition={{ duration: 0.4, delay: 0.05, ease: EASE }}
                className="card-surface flex flex-col p-6"
              >
                <span className="flex size-10 items-center justify-center rounded-xl bg-brand/10 text-brand">
                  <Medal className="size-5" aria-hidden="true" />
                </span>
                <h3 className="mt-4 text-lg font-semibold tracking-tight">Milestones and levels</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  Hit 7, 14, 30, and 100-day streaks, and climb from Baby Smart Champ to Smart
                  Boss as your savings grow.
                </p>
                <div className="mt-6 flex flex-wrap gap-2" aria-hidden="true">
                  {['7 days', '14 days', '30 days', '100 days'].map((label) => (
                    <span
                      key={label}
                      className="rounded-full border border-border px-3 py-1 text-xs font-medium text-muted-foreground"
                    >
                      {label}
                    </span>
                  ))}
                </div>
              </motion.article>

              <motion.article
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={VIEWPORT}
                whileHover={{ y: -2 }}
                transition={{ duration: 0.4, delay: 0.05, ease: EASE }}
                className="card-surface flex flex-col p-6"
              >
                <span className="flex size-10 items-center justify-center rounded-xl bg-brand/10 text-brand">
                  <CalendarClock className="size-5" aria-hidden="true" />
                </span>
                <h3 className="mt-4 text-lg font-semibold tracking-tight">
                  Locked until unlock day
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  Your plan start date decides when you can withdraw — 3, 6, or 12 months
                  later. No early cash-outs, no impulse buys.
                </p>
                <p className="mt-6 inline-flex items-center gap-2 rounded-xl bg-muted/70 px-3.5 py-2.5 text-sm text-foreground">
                  <Lock className="size-4 text-brand" aria-hidden="true" />
                  Unlock date fixed when you start
                </p>
              </motion.article>

              <motion.article
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={VIEWPORT}
                whileHover={{ y: -2 }}
                transition={{ duration: 0.4, delay: 0.05, ease: EASE }}
                className="card-surface flex flex-col p-6"
              >
                <span className="flex size-10 items-center justify-center rounded-xl bg-success/10 text-success">
                  <ShieldCheck className="size-5" aria-hidden="true" />
                </span>
                <h3 className="mt-4 text-lg font-semibold tracking-tight">
                  Deposits a human checks
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  Every deposit arrives with a receipt and bank reference. A reviewer approves
                  or rejects it with a reason before a naira reaches your balance.
                </p>
                <p className="mt-6 inline-flex items-center gap-2 text-sm text-muted-foreground">
                  <BadgeCheck className="size-4 text-success" aria-hidden="true" />
                  Approved deposits show up instantly
                </p>
              </motion.article>
            </div>
          </div>
        </section>

        <section id="plans" className="scroll-mt-20 border-t border-border/70 bg-card/50">
          <div className="mx-auto w-full max-w-6xl px-5 py-16 sm:px-8 lg:py-24">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={VIEWPORT}
              transition={{ duration: 0.4, ease: EASE }}
            >
              <p className="text-xs font-semibold tracking-[0.14em] text-brand uppercase">Plans</p>
              <div className="mt-3 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                <h2 className="max-w-xl text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
                  Pick how long you&apos;re willing to wait.
                </h2>
                <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
                  One active plan at a time. You&apos;ll see your target, your unlock date, and
                  exactly how many days are left from day one.
                </p>
              </div>
            </motion.div>

            <div className="mt-10 grid gap-4 md:grid-cols-3">
              {PLAN_CARDS.map((plan, index) => (
                <motion.article
                  key={plan.months}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={VIEWPORT}
                  whileHover={{ y: -3 }}
                  transition={{ duration: 0.4, delay: index * 0.07, ease: EASE }}
                  className={cn(
                    'card-surface relative flex flex-col p-6',
                    plan.featured && 'ring-2 ring-primary',
                  )}
                >
                  {plan.featured ? (
                    <span className="absolute -top-3 left-6 rounded-full bg-primary px-3 py-1 text-[11px] font-semibold text-primary-foreground">
                      Most popular
                    </span>
                  ) : null}
                  <p className="text-xs font-medium tracking-[0.1em] text-muted-foreground uppercase">
                    {plan.name}
                  </p>
                  <p className="mt-2 text-3xl font-semibold tracking-tight">
                    {plan.months} months
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{plan.blurb}</p>
                  <dl className="mt-6 flex flex-col gap-2.5 text-sm">
                    <div className="flex items-start gap-2.5">
                      <Check className="mt-0.5 size-4 shrink-0 text-brand" aria-hidden="true" />
                      <div>
                        <dt className="sr-only">Unlock rule</dt>
                        <dd>Unlocks {plan.months} months after you start</dd>
                      </div>
                    </div>
                    <div className="flex items-start gap-2.5">
                      <Check className="mt-0.5 size-4 shrink-0 text-brand" aria-hidden="true" />
                      <div>
                        <dt className="sr-only">Example</dt>
                        <dd>
                          ₦500 a day builds about {formatNaira(plan.exampleKobo)} by unlock day
                        </dd>
                      </div>
                    </div>
                  </dl>
                  <Link
                    href={signedIn ? '/dashboard' : '/sign-up'}
                    className={cn(
                      plan.featured ? PRIMARY_BUTTON : OUTLINE_BUTTON,
                      'mt-8 h-11 w-full',
                    )}
                  >
                    {signedIn ? 'Go to dashboard' : `Start with ${plan.months} months`}
                  </Link>
                </motion.article>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto w-full max-w-6xl px-5 py-16 sm:px-8 lg:py-24">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={VIEWPORT}
            transition={{ duration: 0.45, ease: EASE }}
            className="relative overflow-hidden rounded-[28px] bg-primary px-6 py-10 text-primary-foreground sm:px-10 lg:px-14 lg:py-14"
          >
            <PiggyBank
              className="pointer-events-none absolute -right-8 -bottom-10 size-64 opacity-[0.08]"
              strokeWidth={1.2}
              aria-hidden="true"
            />
            <div className="relative z-10 flex flex-col items-start gap-6 lg:flex-row lg:items-center lg:justify-between">
              <div className="max-w-xl">
                <h2 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
                  Your first ₦500 is the hardest. After that, it&apos;s just a streak.
                </h2>
                <p className="mt-3 text-[15px] leading-relaxed text-primary-foreground/75">
                  {signedIn
                    ? 'Pick up where you left off and make today’s deposit count.'
                    : 'Create an account in under a minute, pick your plan, and make today’s deposit count.'}
                </p>
              </div>
              <Link
                href={signedIn ? '/dashboard' : '/sign-up'}
                className={cn(
                  PRIMARY_BUTTON,
                  'h-12 w-full shrink-0 bg-primary-foreground px-6 text-[15px] text-primary hover:bg-primary-foreground/90 sm:w-auto',
                )}
              >
                {signedIn ? 'Go to your dashboard' : 'Create your account'}
                <ArrowRight aria-hidden="true" />
              </Link>
            </div>
          </motion.div>
        </section>
      </main>

      <footer className="border-t border-border/70 bg-card/50">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-5 py-10 sm:px-8 md:flex-row md:items-center md:justify-between">
          <div className="max-w-sm">
            <Logo />
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              Daily savings with a streak you can see and a partner who keeps you honest.
            </p>
          </div>
          <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
            <a href="#how-it-works" className="transition-colors hover:text-foreground">
              How it works
            </a>
            <a href="#features" className="transition-colors hover:text-foreground">
              Features
            </a>
            <a href="#plans" className="transition-colors hover:text-foreground">
              Plans
            </a>
            {signedIn ? (
              <Link href="/dashboard" className="transition-colors hover:text-foreground">
                Dashboard
              </Link>
            ) : (
              <>
                <Link href="/sign-in" className="transition-colors hover:text-foreground">
                  Sign in
                </Link>
                <Link href="/sign-up" className="transition-colors hover:text-foreground">
                  Create account
                </Link>
              </>
            )}
          </nav>
        </div>
        <div className="mx-auto w-full max-w-6xl px-5 pb-8 sm:px-8">
          <p className="border-t border-border/70 pt-6 text-xs leading-relaxed text-muted-foreground">
            © 2026 Smart Piggy.
          </p>
        </div>
      </footer>
    </div>
    </MotionConfig>
  )
}
