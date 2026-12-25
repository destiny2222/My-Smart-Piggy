'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { BellOff, CheckCheck, LoaderCircle } from 'lucide-react'
import { toast } from 'sonner'
import useSWR from 'swr'
import { PageHeader } from '@/components/shared/page-header'
import {
  notificationIcon,
  notificationToneClass,
} from '@/components/shared/notification-style'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { formatClock, relativeTime } from '@/lib/dates'
import { notifications } from '@/lib/piggy/api'
import { useDashboard, useRefresh } from '@/lib/piggy/hooks'
import { describe } from '@/lib/piggy/notification'
import type { Notification } from '@/lib/piggy/types'
import { cn } from '@/lib/utils'

export function NotificationsView() {
  const router = useRouter()
  const [page, setPage] = useState(1)
  const { data, error, mutate } = useSWR(['notifications', page], () => notifications.list(page))
  const unread = useDashboard().data?.unread_notifications ?? 0
  const refresh = useRefresh()
  const [filter, setFilter] = useState<'all' | 'unread'>('all')
  const [marking, setMarking] = useState(false)

  const items = data?.data ?? []
  const visible = filter === 'unread' ? items.filter((item) => !item.read_at) : items

  async function markAll() {
    if (marking || unread === 0) return
    setMarking(true)
    try {
      await notifications.markAllRead()
      await refresh()
      toast.success('All notifications marked as read')
    } catch (caught) {
      toast.error(caught instanceof Error ? caught.message : 'Could not update notifications.')
    } finally {
      setMarking(false)
    }
  }

  function openItem(item: Notification) {
    if (!item.read_at) void notifications.markRead(item.id).then(refresh).catch(() => undefined)
    router.push(describe(item).href)
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Updates"
        title="Notifications"
        description="Deposit decisions, partner activity, milestones, and weekly reports land here."
        actions={
          <Button
            variant="outline"
            className="h-10 rounded-xl bg-card px-4 text-sm"
            onClick={markAll}
            disabled={unread === 0 || marking}
          >
            {marking ? (
              <LoaderCircle className="animate-spin" aria-hidden="true" />
            ) : (
              <CheckCheck aria-hidden="true" />
            )}
            Mark all as read
          </Button>
        }
      />

      <section className="card-surface overflow-hidden" aria-label="Notification list">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-3 sm:px-5">
          <div
            role="group"
            aria-label="Filter notifications"
            className="flex w-fit items-center gap-0.5 rounded-xl bg-muted p-1"
          >
            {(
              [
                { value: 'all', label: 'All' },
                { value: 'unread', label: `Unread (${unread})` },
              ] as const
            ).map((option) => (
              <button
                key={option.value}
                type="button"
                aria-pressed={filter === option.value}
                onClick={() => setFilter(option.value)}
                className={cn(
                  'rounded-lg px-3 py-1.5 text-xs font-medium transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50',
                  filter === option.value
                    ? 'bg-card text-foreground shadow-[0_1px_2px_0_rgb(15_40_30/0.08)]'
                    : 'text-muted-foreground hover:text-foreground',
                )}
              >
                {option.label}
              </button>
            ))}
          </div>
          <p className="text-xs text-muted-foreground">
            Newest first · {unread > 0 ? `${unread} unread` : 'all caught up'}
          </p>
        </div>

        {error && !data ? (
          <div className="flex flex-col items-start gap-3 px-5 py-8">
            <p className="text-sm text-muted-foreground">
              {error.message}
            </p>
            <Button variant="outline" className="rounded-xl" onClick={() => void mutate()}>
              Try again
            </Button>
          </div>
        ) : !data ? (
          <div className="flex flex-col gap-4 p-5" aria-hidden="true">
            {Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="flex gap-3">
                <Skeleton className="size-9 shrink-0 rounded-xl" />
                <div className="flex flex-1 flex-col gap-2">
                  <Skeleton className="h-4 w-52 max-w-full" />
                  <Skeleton className="h-3 w-full max-w-md" />
                </div>
              </div>
            ))}
          </div>
        ) : visible.length === 0 ? (
          <div className="px-5 py-14 text-center">
            <span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
              <BellOff className="size-5" aria-hidden="true" />
            </span>
            <p className="mt-4 text-sm font-medium">
              {filter === 'unread' ? 'No unread notifications' : 'Nothing here yet'}
            </p>
            <p className="mx-auto mt-1 max-w-sm text-sm leading-relaxed text-muted-foreground">
              {filter === 'unread'
                ? 'You have read everything. New updates will show up here.'
                : 'Deposit decisions, partner saves, and milestones will show up here as they happen.'}
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-border">
            {visible.map((item) => {
              const Icon = notificationIcon(item.type)
              const { title, tone } = describe(item)
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => openItem(item)}
                    className={cn(
                      'flex w-full items-start gap-3.5 px-4 py-4 text-left transition-colors outline-none hover:bg-accent/60 focus-visible:bg-accent/60 sm:px-5',
                      !item.read_at && 'bg-brand/[0.03]',
                    )}
                  >
                    <span
                      className={cn(
                        'mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl',
                        notificationToneClass(tone),
                      )}
                    >
                      <Icon className="size-[18px]" strokeWidth={1.9} aria-hidden="true" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-start gap-2">
                        <span className="text-sm font-semibold text-foreground">
                          {title}
                        </span>
                        {!item.read_at ? (
                          <span
                            className="mt-1.5 size-1.5 shrink-0 rounded-full bg-flame"
                            aria-label="Unread"
                          />
                        ) : null}
                      </span>
                      <span className="mt-1 block text-sm leading-relaxed text-muted-foreground">
                        {item.message}
                      </span>
                      <span className="mt-1.5 block text-xs text-muted-foreground/80">
                        {relativeTime(item.created_at)} · {formatClock(item.created_at)} WAT
                      </span>
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>
        )}

        {data && data.last_page > 1 ? (
          <div className="flex items-center justify-between gap-2 border-t border-border px-4 py-3 text-xs text-muted-foreground sm:px-5">
            <Button variant="outline" size="sm" className="bg-card" onClick={() => setPage(page - 1)} disabled={page <= 1}>
              Newer
            </Button>
            Page {data.current_page} of {data.last_page}
            <Button variant="outline" size="sm" className="bg-card" onClick={() => setPage(page + 1)} disabled={page >= data.last_page}>
              Older
            </Button>
          </div>
        ) : null}
      </section>
    </div>
  )
}
