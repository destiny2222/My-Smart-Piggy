'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import {
  Bell,
  CalendarDays,
  ChevronDown,
  Flame,
  History as HistoryIcon,
  LayoutDashboard,
  LoaderCircle,
  LogOut,
  Menu,
  Settings,
  Trophy,
  Users,
  Wallet,
  type LucideIcon,
} from 'lucide-react'
import { useSWRConfig } from 'swr'
import { Logo } from '@/components/brand/logo'
import { NotificationsMenu } from '@/components/shell/notifications-menu'
import { UserAvatar } from '@/components/shared/user-avatar'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet'
import { formatDateLong, toDateKey } from '@/lib/dates'
import { auth } from '@/lib/piggy/api'
import { ApiError, clearToken, endSessionIfIdle, getToken } from '@/lib/piggy/client'
import { useAccount, useDashboard } from '@/lib/piggy/hooks'
import type { Account } from '@/lib/piggy/types'
import { photoUrl } from '@/lib/piggy/photo'
import { disablePush } from '@/lib/piggy/push'
import { cn } from '@/lib/utils'

interface NavItem {
  href: string
  label: string
  icon: LucideIcon
  badge?: 'unread'
}

const USER_NAV: NavItem[] = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/history', label: 'History', icon: HistoryIcon },
  { href: '/savings', label: 'Savings', icon: Wallet },
  { href: '/streak', label: 'Smart Streak', icon: Flame },
  { href: '/connect', label: 'Smart Connect', icon: Users },
  { href: '/reports', label: 'Reports', icon: Trophy },
  { href: '/notifications', label: 'Notifications', icon: Bell, badge: 'unread' },
  { href: '/settings', label: 'Settings', icon: Settings },
]

function isActive(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`)
}

function SidebarContent({
  items,
  pathname,
  user,
  unread,
  onNavigate,
}: {
  items: NavItem[]
  pathname: string
  user: Account
  unread: number
  onNavigate?: () => void
}) {
  return (
    <div className="flex h-full flex-col">
      <div className="flex h-16 shrink-0 items-center border-b border-sidebar-border/70 px-4">
        <Logo href="/dashboard" />
      </div>

      <nav aria-label="Primary" className="scrollbar-thin flex-1 overflow-y-auto px-3 py-4">
        <p className="mb-2 px-2.5 text-[11px] font-medium tracking-[0.08em] text-muted-foreground uppercase">
          Your savings
        </p>
        <ul className="flex flex-col gap-0.5">
          {items.map((item) => {
            const active = isActive(pathname, item.href)
            const Icon = item.icon
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={onNavigate}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'group relative flex h-10 items-center gap-2.5 rounded-xl px-2.5 text-sm transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50',
                    active
                      ? 'bg-sidebar-accent font-medium text-sidebar-accent-foreground'
                      : 'text-muted-foreground hover:bg-sidebar-accent/70 hover:text-sidebar-accent-foreground',
                  )}
                >
                  <Icon
                    className={cn(
                      'size-[18px] shrink-0 transition-colors',
                      active ? 'text-brand' : 'text-muted-foreground/80 group-hover:text-sidebar-accent-foreground',
                    )}
                    strokeWidth={1.8}
                    aria-hidden="true"
                  />
                  <span className="truncate">{item.label}</span>
                  {item.badge === 'unread' && unread > 0 ? (
                    <span className="ml-auto flex min-w-5 items-center justify-center rounded-full bg-flame px-1.5 text-[10px] leading-5 font-semibold text-flame-foreground tabular-nums">
                      {unread > 9 ? '9+' : unread}
                    </span>
                  ) : null}
                </Link>
              </li>
            )
          })}
        </ul>

        <div className="mt-6 rounded-2xl border border-border bg-muted/60 p-4">
          <p className="flex items-center gap-2 text-sm font-semibold text-foreground">
            <Flame className="size-4 text-flame" aria-hidden="true" />
            Save ₦500 a day
          </p>
          <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
            One approved deposit keeps your Smart Streak alive. Miss a day and the flame
            goes out.
          </p>
        </div>
      </nav>

      <div className="shrink-0 border-t border-sidebar-border/70 p-3">
        <div className="flex items-center gap-2.5 rounded-xl px-1.5 py-1.5">
          <UserAvatar name={user.name} src={photoUrl(user)} className="size-9" />
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-sidebar-foreground">{user.name}</p>
            <p className="truncate text-xs text-muted-foreground">@{user.username}</p>
          </div>
        </div>
      </div>
    </div>
  )
}

function UserMenu({ user }: { user: Account }) {
  const router = useRouter()
  const { mutate } = useSWRConfig()
  const [signingOut, setSigningOut] = useState(false)

  async function signOut() {
    if (signingOut) return
    setSigningOut(true)
    try {
      await disablePush().catch(() => undefined)
      await auth.logout()
    } catch {
      // The token is dropped here either way.
    }
    clearToken()
    router.replace('/sign-in')
    await mutate(() => true, undefined, { revalidate: false })
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={<button type="button" />}
        aria-label="Open account menu"
        className="flex h-9 shrink-0 items-center gap-2 rounded-xl p-0.5 pr-1 transition-colors outline-none hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring/50 data-popup-open:bg-accent"
      >
        <UserAvatar name={user.name} src={photoUrl(user)} className="size-8" />
        <span className="hidden max-w-32 truncate text-sm font-medium text-foreground md:inline">
          {user.name.split(/\s+/)[0]}
        </span>
        <ChevronDown className="hidden size-3.5 text-muted-foreground md:inline" aria-hidden="true" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={8} className="w-60 rounded-xl">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="px-2 py-1.5">
            <span className="block truncate text-sm font-medium text-foreground">
              {user.name}
            </span>
            <span className="block truncate text-xs font-normal text-muted-foreground">
              {user.email}
            </span>
          </DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem className="py-1.5" onClick={() => router.push('/settings')}>
          <Settings aria-hidden="true" />
          Profile &amp; settings
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          variant="destructive"
          className="py-1.5"
          disabled={signingOut}
          onClick={signOut}
        >
          <LogOut aria-hidden="true" />
          {signingOut ? 'Signing out…' : 'Sign out'}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

/** Guards the signed-in pages and draws the sidebar and header around them. */
export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const [mobileOpen, setMobileOpen] = useState(false)
  const { data: user, error, mutate } = useAccount()
  const ready = Boolean(user?.email_verified_at && user.username && user.consented_at)

  useEffect(() => {
    if (!getToken()) router.replace('/sign-in')
    else if (user && !user.email_verified_at) router.replace('/verify-email')
    else if (user && !ready) router.replace('/welcome')
  }, [user, ready, router])

  useEffect(() => {
    endSessionIfIdle()
    // Timers slow down or stop in a hidden tab or a sleeping computer, so check on return too.
    const timer = setInterval(endSessionIfIdle, 15_000)
    document.addEventListener('visibilitychange', endSessionIfIdle)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', endSessionIfIdle)
    }
  }, [])

  if (!user || !ready) {
    return (
      <div className="flex min-h-svh flex-col items-center justify-center gap-3 px-6 text-center">
        {error instanceof ApiError && error.status !== 401 ? (
          <>
            <p className="text-sm text-muted-foreground">{error.message}</p>
            <button type="button" className="text-sm font-semibold text-brand" onClick={() => void mutate()}>
              Try again
            </button>
          </>
        ) : (
          <LoaderCircle className="size-6 animate-spin text-brand" aria-label="Loading" />
        )}
      </div>
    )
  }

  return (
    <Shell user={user} pathname={pathname} mobileOpen={mobileOpen} setMobileOpen={setMobileOpen}>
      {children}
    </Shell>
  )
}

function Shell({
  user,
  pathname,
  mobileOpen,
  setMobileOpen,
  children,
}: {
  user: Account
  pathname: string
  mobileOpen: boolean
  setMobileOpen: (open: boolean) => void
  children: React.ReactNode
}) {
  const unread = useDashboard().data?.unread_notifications ?? 0
  const items = USER_NAV
  const activeItem = items.find((item) => isActive(pathname, item.href))

  return (
    <div className="flex min-h-svh bg-background">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-card focus:px-3 focus:py-2 focus:text-sm focus:shadow-lg"
      >
        Skip to content
      </a>

      <aside className="sticky top-0 hidden h-svh w-[252px] shrink-0 border-r border-sidebar-border bg-sidebar lg:block">
        <SidebarContent items={items} pathname={pathname} user={user} unread={unread} />
      </aside>

      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent
          side="left"
          className="w-[276px] gap-0 bg-sidebar p-0 sm:max-w-[276px]"
        >
          <SheetTitle className="sr-only">Navigation</SheetTitle>
          <SidebarContent
            items={items}
            pathname={pathname}
            user={user}
            unread={unread}
            onNavigate={() => setMobileOpen(false)}
          />
        </SheetContent>
      </Sheet>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center gap-3 border-b border-border/70 bg-background/85 px-4 backdrop-blur sm:px-6">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation"
            className="flex size-9 shrink-0 items-center justify-center rounded-xl text-muted-foreground transition-colors outline-none hover:bg-accent hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 lg:hidden"
          >
            <Menu className="size-[18px]" aria-hidden="true" />
          </button>
          <span className="truncate text-sm font-medium text-foreground lg:hidden">
            {activeItem?.label ?? 'Smart Piggy'}
          </span>

          <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
            <span className="mr-1 hidden items-center gap-2 text-sm text-muted-foreground md:inline-flex">
              <CalendarDays className="size-4" aria-hidden="true" />
              {formatDateLong(toDateKey())}
            </span>
            <NotificationsMenu unread={unread} />
            <UserMenu user={user} />
          </div>
        </header>

        <main
          id="main-content"
          className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8 lg:py-10"
        >
          {children}
        </main>
      </div>
    </div>
  )
}
