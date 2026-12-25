import { Flame, LockOpen, PiggyBank, Users } from 'lucide-react'
import { Logo } from '@/components/brand/logo'
import { cn } from '@/lib/utils'

const PREVIEW_DAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S']

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-svh lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
      <aside className="relative hidden overflow-hidden bg-primary p-10 text-primary-foreground lg:flex lg:flex-col lg:justify-between">
        <PiggyBank
          className="pointer-events-none absolute -right-12 -bottom-14 size-[22rem] opacity-[0.07]"
          strokeWidth={1.2}
          aria-hidden="true"
        />
        <div className="relative z-10">
          <Logo inverted href="/" />
        </div>

        <div className="relative z-10 max-w-md">
          <p className="mb-3 text-xs font-semibold tracking-[0.16em] text-primary-foreground/65 uppercase">
            Daily savings, shared streaks
          </p>
          <h2 className="text-[32px] leading-[1.12] font-semibold tracking-tight text-balance">
            Small daily savings. A streak worth protecting.
          </h2>
          <p className="mt-4 text-[15px] leading-relaxed text-primary-foreground/80">
            Save ₦500 or more a day, lock it until your unlock date, and keep a flame
            alive with a partner who saves alongside you.
          </p>

          <div className="mt-8 rounded-2xl border border-primary-foreground/15 bg-primary-foreground/8 p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-primary-foreground/70">
                Smart Streak · sample week
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-flame px-2.5 py-1 text-xs font-semibold text-flame-foreground">
                <Flame className="size-3.5" aria-hidden="true" />
                6 days
              </span>
            </div>
            <ol className="mt-4 grid grid-cols-7 gap-2" aria-hidden="true">
              {PREVIEW_DAYS.map((label, index) => (
                <li key={index} className="flex flex-col items-center gap-1.5">
                  <span className="text-[11px] text-primary-foreground/60">{label}</span>
                  <span
                    className={cn(
                      'flex size-9 items-center justify-center rounded-xl text-sm font-semibold',
                      index < 5 && 'bg-flame text-flame-foreground',
                      index === 5 && 'border-2 border-dashed border-primary-foreground/40',
                      index === 6 && 'bg-primary-foreground/10 text-primary-foreground/50',
                    )}
                  >
                    {index < 5 ? <Flame className="size-4" /> : index + 1}
                  </span>
                </li>
              ))}
            </ol>
          </div>

          <ul className="mt-8 flex flex-col gap-3.5 text-sm text-primary-foreground/85">
            <li className="flex items-center gap-3">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary-foreground/10">
                <Flame className="size-4 text-flame" aria-hidden="true" />
              </span>
              One approved deposit a day keeps your streak alive
            </li>
            <li className="flex items-center gap-3">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary-foreground/10">
                <Users className="size-4" aria-hidden="true" />
              </span>
              A partner sees your saving days — never your amounts
            </li>
            <li className="flex items-center gap-3">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary-foreground/10">
                <LockOpen className="size-4" aria-hidden="true" />
              </span>
              Savings stay locked until your unlock date
            </li>
          </ul>
        </div>

        <p className="relative z-10 max-w-sm text-xs leading-relaxed text-primary-foreground/55">
          Smart Piggy never asks for your card or bank login.
        </p>
      </aside>

      <main className="flex min-h-svh flex-col items-center justify-center bg-background px-5 py-10 sm:px-8">
        <div className="mb-8 flex w-full max-w-md items-center justify-between lg:hidden">
          <Logo />
        </div>
        <div className="w-full max-w-md">{children}</div>
      </main>
    </div>
  )
}
