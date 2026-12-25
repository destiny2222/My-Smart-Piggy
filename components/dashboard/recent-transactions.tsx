'use client'

import Link from 'next/link'
import { ArrowUpRight, Receipt as ReceiptIcon } from 'lucide-react'
import { TransactionRow } from '@/components/history/transaction-row'
import { buttonVariants } from '@/components/ui/button'
import type { Deposit } from '@/lib/piggy/types'
import { cn } from '@/lib/utils'

export function RecentTransactions({
  deposits,
  canDeposit,
}: {
  deposits: Deposit[]
  canDeposit: boolean
}) {
  return (
    <section
      className="card-surface flex flex-col overflow-hidden lg:col-span-7"
      aria-labelledby="recent-transactions-heading"
    >
      <div className="flex items-start justify-between gap-3 border-b border-border px-4 py-4 sm:px-5">
        <div>
          <h2 id="recent-transactions-heading" className="text-sm font-semibold">
            Recent transactions
          </h2>
          <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
            Your latest deposits and their review status.
          </p>
        </div>
        <Link
          href="/history"
          className="inline-flex shrink-0 items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-brand outline-none hover:bg-brand/6 focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          View all
          <ArrowUpRight className="size-3.5" aria-hidden="true" />
        </Link>
      </div>

      {deposits.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center px-5 py-10 text-center">
          <span className="flex size-12 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
            <ReceiptIcon className="size-5" aria-hidden="true" />
          </span>
          <p className="mt-4 text-sm font-medium">No transactions yet</p>
          <p className="mx-auto mt-1 max-w-xs text-sm leading-relaxed text-muted-foreground">
            Every deposit you record will show up here with its review status.
          </p>
          {canDeposit ? (
            <Link
              href="/savings?deposit=1"
              className={cn(buttonVariants({ size: 'lg' }), 'mt-4 h-9 rounded-xl px-4 text-sm')}
            >
              Make a deposit
            </Link>
          ) : null}
        </div>
      ) : (
        <ul className="divide-y divide-border">
          {deposits.map((deposit) => (
            <TransactionRow key={deposit.id} deposit={deposit} />
          ))}
        </ul>
      )}
    </section>
  )
}
