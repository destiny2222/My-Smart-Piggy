'use client'

import { useRef, useState } from 'react'
import Link from 'next/link'
import { ChevronLeft, ChevronRight, Receipt as ReceiptIcon, X } from 'lucide-react'
import { TransactionRow } from '@/components/history/transaction-row'
import {
  ANY_DATE,
  DateRangeFilter,
  hasDateRange,
  type DateRange,
} from '@/components/shared/date-range-filter'
import { Button, buttonVariants } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { pluralize } from '@/lib/format'
import { useDeposits } from '@/lib/piggy/hooks'
import type { Deposit } from '@/lib/piggy/types'
import { cn } from '@/lib/utils'

const PAGE_SIZE = 8

type StatusFilter = 'all' | Deposit['status']

const FILTERS: { value: StatusFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'pending', label: 'Pending' },
  { value: 'approved', label: 'Approved' },
  { value: 'rejected', label: 'Rejected' },
]

function HistorySkeleton() {
  return (
    <ul className="divide-y divide-border" aria-hidden="true">
      {Array.from({ length: PAGE_SIZE }).map((_, index) => (
        <li key={index} className="flex items-start gap-3 px-4 py-4 sm:px-5">
          <Skeleton className="size-9 shrink-0 rounded-xl" />
          <div className="flex flex-1 flex-col gap-1.5">
            <div className="flex items-center justify-between gap-2">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-6 w-20 rounded-full" />
            </div>
            <Skeleton className="h-3 w-44 max-w-full" />
            <Skeleton className="h-3 w-56 max-w-full" />
          </div>
        </li>
      ))}
    </ul>
  )
}

export function HistoryBrowser({ onResend }: { onResend?: (deposit: Deposit) => void }) {
  const sectionRef = useRef<HTMLElement>(null)
  const [status, setStatus] = useState<StatusFilter>('all')
  const [range, setRange] = useState<DateRange>(ANY_DATE)
  const [page, setPage] = useState(1)
  const { data, error, mutate } = useDeposits()
  const matching = data?.filter(
    (deposit) =>
      (status === 'all' || deposit.status === status) &&
      (!range.from || deposit.date >= range.from) &&
      (!range.to || deposit.date <= range.to),
  )
  const totalPages = Math.max(1, Math.ceil((matching?.length ?? 0) / PAGE_SIZE))
  const current = Math.min(page, totalPages)
  const history = matching && {
    items: matching.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE),
    total: matching.length,
    totalPages,
    page: current,
    pageSize: PAGE_SIZE,
  }
  const dateRangeActive = hasDateRange(range)
  const filtersActive = status !== 'all' || dateRangeActive
  const emptyFilterHint =
    status !== 'all' && dateRangeActive
      ? 'status or date'
      : status !== 'all'
        ? 'status'
        : 'date range'

  function changeFilter(next: StatusFilter) {
    setStatus(next)
    setPage(1)
  }

  function changeRange(next: DateRange) {
    setRange(next)
    setPage(1)
  }

  function clearFilters() {
    setStatus('all')
    setRange(ANY_DATE)
    setPage(1)
  }

  function goToPage(next: number) {
    setPage(next)
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    sectionRef.current?.scrollIntoView({
      behavior: reduceMotion ? 'auto' : 'smooth',
      block: 'start',
    })
  }

  const firstIndex = history ? (history.page - 1) * history.pageSize + 1 : 0
  const lastIndex = history ? Math.min(history.page * history.pageSize, history.total) : 0

  return (
    <section
      ref={sectionRef}
      aria-labelledby="history-heading"
      className="card-surface scroll-mt-24 overflow-hidden"
    >
      <div className="border-b border-border px-4 py-4 sm:px-5">
        <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-2">
          <div>
            <h2 id="history-heading" className="text-base font-semibold tracking-tight">
              All transactions
            </h2>
            <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
              Deposits count from the day you made the transfer, newest first.
            </p>
          </div>
          {filtersActive ? (
            <Button
              variant="ghost"
              size="sm"
              className="h-8 rounded-lg px-2.5 text-xs text-muted-foreground hover:text-foreground"
              onClick={clearFilters}
            >
              <X aria-hidden="true" />
              Clear filters
            </Button>
          ) : null}
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label="Filter transactions by status"
            className="flex w-fit items-center gap-0.5 rounded-xl bg-muted p-1"
          >
            {FILTERS.map((filter) => (
              <button
                key={filter.value}
                type="button"
                aria-pressed={status === filter.value}
                onClick={() => changeFilter(filter.value)}
                className={cn(
                  'rounded-lg px-3 py-1.5 text-xs font-medium transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50',
                  status === filter.value
                    ? 'bg-card text-foreground shadow-[0_1px_2px_0_rgb(15_40_30/0.08)]'
                    : 'text-muted-foreground hover:text-foreground',
                )}
              >
                {filter.label}
              </button>
            ))}
          </div>
          <DateRangeFilter
            value={range}
            onChange={changeRange}
            label="Filter transactions by date range"
          />
        </div>
      </div>

      {error && !history ? (
        <div className="flex flex-col items-start gap-3 px-5 py-10">
          <p className="text-sm text-muted-foreground">
            {error.message}
          </p>
          <Button variant="outline" className="rounded-xl" onClick={() => void mutate()}>
            Try again
          </Button>
        </div>
      ) : !history ? (
        <HistorySkeleton />
      ) : history.items.length === 0 ? (
        <div className="flex flex-col items-center justify-center px-5 py-14 text-center">
          <span className="flex size-12 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
            <ReceiptIcon className="size-5" aria-hidden="true" />
          </span>
          {!filtersActive ? (
            <>
              <p className="mt-4 text-sm font-medium">No transactions yet</p>
              <p className="mx-auto mt-1 max-w-sm text-sm leading-relaxed text-muted-foreground">
                Record your first bank transfer on the Savings page and it will show up here for
                review.
              </p>
              <Link
                href="/savings"
                className={cn(buttonVariants({ size: 'lg' }), 'mt-4 h-9 rounded-xl px-4 text-sm')}
              >
                Go to Savings
              </Link>
            </>
          ) : (
            <>
              <p className="mt-4 text-sm font-medium">
                {status === 'all'
                  ? 'No transactions in this date range'
                  : dateRangeActive
                    ? `No ${status} transactions in this date range`
                    : `No ${status} transactions`}
              </p>
              <p className="mx-auto mt-1 max-w-sm text-sm leading-relaxed text-muted-foreground">
                Try a different {emptyFilterHint} to see the rest of your history.
              </p>
              <Button
                variant="outline"
                className="mt-4 h-9 rounded-xl px-4 text-sm"
                onClick={clearFilters}
              >
                Clear filters
              </Button>
            </>
          )}
        </div>
      ) : (
        <>
          <ul className="divide-y divide-border">
            {history.items.map((deposit) => (
              <TransactionRow key={deposit.id} deposit={deposit} onResend={onResend} />
            ))}
          </ul>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-4 py-3 sm:px-5">
            <p className="text-xs text-muted-foreground" aria-live="polite">
              Showing{' '}
              <span className="font-medium text-foreground tabular-nums">
                {firstIndex}–{lastIndex}
              </span>{' '}
              of <span className="font-medium text-foreground tabular-nums">{history.total}</span>{' '}
              {pluralize(history.total, 'transaction')}
              {status === 'all' ? '' : ` marked ${status}`}
              {dateRangeActive ? ' in this date range' : ''}
            </p>
            {history.totalPages > 1 ? (
              <nav aria-label="History pages" className="flex items-center gap-1.5">
                <Button
                  variant="outline"
                  size="sm"
                  className="h-8 rounded-lg bg-card"
                  onClick={() => goToPage(history.page - 1)}
                  disabled={history.page <= 1}
                >
                  <ChevronLeft aria-hidden="true" />
                  Prev
                </Button>
                <span className="px-1 text-xs text-muted-foreground tabular-nums">
                  Page {history.page} of {history.totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  className="h-8 rounded-lg bg-card"
                  onClick={() => goToPage(history.page + 1)}
                  disabled={history.page >= history.totalPages}
                >
                  Next
                  <ChevronRight aria-hidden="true" />
                </Button>
              </nav>
            ) : null}
          </div>
        </>
      )}
    </section>
  )
}
