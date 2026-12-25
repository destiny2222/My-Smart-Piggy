'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Bell, LoaderCircle } from 'lucide-react'
import { toast } from 'sonner'
import {
  notificationIcon,
  notificationToneClass,
} from '@/components/shared/notification-style'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Skeleton } from '@/components/ui/skeleton'
import { relativeTime } from '@/lib/dates'
import { notifications } from '@/lib/piggy/api'
import { useInbox, useRefresh } from '@/lib/piggy/hooks'
import { describe } from '@/lib/piggy/notification'
import type { Notification } from '@/lib/piggy/types'
import { cn } from '@/lib/utils'

export function NotificationsMenu({ unread }: { unread: number }) {
  const router = useRouter()
  const { data } = useInbox()
  const refresh = useRefresh()
  const [open, setOpen] = useState(false)
  const [updating, setUpdating] = useState(false)
  const preview = data?.data.slice(0, 6) ?? []

  async function markAllRead() {
    if (updating || unread === 0) return
    setUpdating(true)
    try {
      await notifications.markAllRead()
      await refresh()
      toast.success('All notifications marked as read')
    } catch {
      toast.error('Could not update notifications', { description: 'Please try again.' })
    } finally {
      setUpdating(false)
    }
  }

  function openItem(item: Notification) {
    setOpen(false)
    if (!item.read_at) void notifications.markRead(item.id).then(refresh).catch(() => undefined)
    router.push(describe(item).href)
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={<button type="button" />}
        aria-label={unread > 0 ? `Notifications, ${unread} unread` : 'Notifications'}
        className="relative flex size-9 shrink-0 items-center justify-center rounded-xl text-muted-foreground transition-colors outline-none hover:bg-accent hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 data-popup-open:bg-accent data-popup-open:text-foreground"
      >
        <Bell className="size-[18px]" strokeWidth={1.9} aria-hidden="true" />
        {unread > 0 ? (
          <span className="absolute top-1 right-1 flex min-w-4 items-center justify-center rounded-full bg-flame px-1 text-[10px] leading-4 font-semibold text-flame-foreground tabular-nums">
            {unread > 9 ? '9+' : unread}
          </span>
        ) : null}
      </PopoverTrigger>
      <PopoverContent
        align="end"
        sideOffset={8}
        className="w-[min(380px,calc(100vw-2rem))] gap-0 overflow-hidden rounded-2xl p-0"
      >
        <div className="flex items-center justify-between gap-2 border-b border-border px-4 py-3">
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-semibold">Notifications</h2>
            {unread > 0 ? (
              <span className="rounded-full bg-flame/12 px-2 py-0.5 text-xs font-medium text-flame-ink">
                {unread} new
              </span>
            ) : null}
          </div>
          <button
            type="button"
            onClick={markAllRead}
            disabled={unread === 0 || updating}
            className="inline-flex items-center gap-1.5 rounded-md text-xs font-medium text-brand transition-colors outline-none hover:text-brand/80 focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-default disabled:text-muted-foreground disabled:opacity-70"
          >
            {updating ? <LoaderCircle className="size-3 animate-spin" aria-hidden="true" /> : null}
            Mark all as read
          </button>
        </div>

        <div className="scrollbar-thin max-h-[360px] overflow-y-auto">
          {!data ? (
            <div className="flex flex-col gap-4 p-4">
              {Array.from({ length: 3 }).map((_, index) => (
                <div key={index} className="flex gap-3">
                  <Skeleton className="size-8 shrink-0 rounded-lg" />
                  <div className="flex flex-1 flex-col gap-1.5">
                    <Skeleton className="h-3.5 w-32" />
                    <Skeleton className="h-3 w-full" />
                  </div>
                </div>
              ))}
            </div>
          ) : preview.length === 0 ? (
            <p className="px-4 py-10 text-center text-sm text-muted-foreground">
              You&apos;re all caught up.
            </p>
          ) : (
            <ul className="divide-y divide-border">
              {preview.map((item) => {
                const Icon = notificationIcon(item.type)
                const { title, tone } = describe(item)
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => openItem(item)}
                      className={cn(
                        'flex w-full items-start gap-3 px-4 py-3 text-left transition-colors outline-none hover:bg-accent/60 focus-visible:bg-accent/60',
                        !item.read_at && 'bg-brand/[0.03]',
                      )}
                    >
                      <span
                        className={cn(
                          'mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg',
                          notificationToneClass(tone),
                        )}
                      >
                        <Icon className="size-4" strokeWidth={1.9} aria-hidden="true" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center gap-2">
                          <span className="truncate text-sm font-medium text-foreground">
                            {title}
                          </span>
                          {!item.read_at ? (
                            <span
                              className="size-1.5 shrink-0 rounded-full bg-flame"
                              aria-label="Unread"
                            />
                          ) : null}
                        </span>
                        <span className="mt-0.5 line-clamp-2 block text-xs leading-relaxed text-muted-foreground">
                          {item.message}
                        </span>
                        <span className="mt-1 block text-[11px] text-muted-foreground/80">
                          {relativeTime(item.created_at)}
                        </span>
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
        </div>

        <Link
          href="/notifications"
          onClick={() => setOpen(false)}
          className="block border-t border-border px-4 py-3 text-center text-xs font-semibold text-brand outline-none hover:bg-accent/60 focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          View all notifications
        </Link>
      </PopoverContent>
    </Popover>
  )
}
