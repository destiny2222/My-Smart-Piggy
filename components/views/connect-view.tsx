'use client'

import { useState } from 'react'
import {
  CircleCheck,
  Clock,
  Copy,
  Flame,
  Link2,
  LoaderCircle,
  Lock,
  Search,
  UserPlus,
  X,
} from 'lucide-react'
import { toast } from 'sonner'
import useSWR from 'swr'
import { FormAlert } from '@/components/shared/form-alert'
import { PageHeader } from '@/components/shared/page-header'
import { UserAvatar } from '@/components/shared/user-avatar'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { formatDateLong, relativeTime } from '@/lib/dates'
import { pluralize } from '@/lib/format'
import { partners as api } from '@/lib/piggy/api'
import { useDashboard, usePartners, useRefresh } from '@/lib/piggy/hooks'
import { cn } from '@/lib/utils'

function InviteLink({ link }: { link: string }) {
  const [copied, setCopied] = useState(false)

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(link)
      setCopied(true)
      toast.success('Invite link copied', {
        description: 'Send it to a friend. Once they verify their email, they get a partner request from you.',
      })
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      toast.error('Could not copy the link', { description: 'Select the link and copy it manually.' })
    }
  }

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
      <div className="flex min-w-0 flex-1 items-center gap-2 rounded-xl border border-border bg-background px-3 py-2">
        <Link2 className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
        <span className="min-w-0 flex-1 truncate font-mono text-xs text-foreground" title={link}>
          {link}
        </span>
      </div>
      <Button
        type="button"
        variant="outline"
        className="h-10 shrink-0 rounded-xl bg-card px-4 text-sm"
        onClick={copyLink}
      >
        {copied ? <CircleCheck aria-hidden="true" /> : <Copy aria-hidden="true" />}
        {copied ? 'Copied' : 'Copy invite link'}
      </Button>
    </div>
  )
}

export function ConnectView() {
  const { data: partners, error, mutate } = usePartners()
  const { data: requests } = useSWR('partner-requests', api.requests)
  const { data: dashboard } = useDashboard()
  const refresh = useRefresh()
  const [busy, setBusy] = useState<string | null>(null)
  const [queryInput, setQueryInput] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const {
    data: suggestions,
    error: searchError,
  } = useSWR(['suggestions', searchTerm], () => api.suggestions(searchTerm || undefined))

  async function run(key: string, action: () => Promise<void>, message: string) {
    if (busy) return
    setBusy(key)
    try {
      await action()
      toast.success(message)
    } catch (caught) {
      toast.error(caught instanceof Error ? caught.message : 'Something went wrong. Please try again.')
    } finally {
      await refresh()
      setBusy(null)
    }
  }

  const respond = (id: number, status: 'accepted' | 'declined' | 'blocked', username: string) =>
    run(
      `request-${id}`,
      () => api.respond(id, status),
      status === 'accepted'
        ? `You and @${username} are partners`
        : status === 'declined'
          ? `Request from @${username} declined`
          : `@${username} is blocked`,
    )

  if (!partners || !requests) {
    return (
      <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Partners & invites"
        title="Smart Connect"
        description="Save alongside friends. Partners see each other's saving days and a shared streak — never amounts or balances."
      />
        {error ? (
          <div className="card-surface flex flex-col items-start gap-3 p-6">
            <h2 className="text-base font-semibold">We couldn&apos;t load your connections</h2>
            <p className="text-sm text-muted-foreground">{error.message}</p>
            <Button variant="outline" className="rounded-xl" onClick={() => void mutate()}>
              Try again
            </Button>
          </div>
        ) : (
          <Skeleton className="h-72 rounded-2xl" />
        )}
      </div>
    )
  }

  const { incoming, outgoing } = requests

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Partners & invites"
        title="Smart Connect"
        description="Save alongside friends. Partners see each other's saving days and a shared streak — never amounts or balances."
      />
      <section className="card-surface p-5 sm:p-6" aria-label="Invite a friend">
        <div className="flex items-start gap-3">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-brand/10 text-brand">
            <UserPlus className="size-5" aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-base font-semibold tracking-tight">Invite a friend</h2>
            <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted-foreground">
              Share your personal link. When someone signs up with it and verifies their email,
              they get a partner request from you automatically.
            </p>
          </div>
        </div>
        <div className="mt-5">
          {dashboard ? <InviteLink link={dashboard.invite_link} /> : <Skeleton className="h-10 rounded-xl" />}
        </div>
      </section>

      {partners.map((partner) => (
        <section
          key={partner.id}
          className="relative overflow-hidden rounded-3xl bg-primary p-6 text-primary-foreground shadow-[0_24px_50px_-30px_rgb(14_70_50/0.6)] sm:p-7"
          aria-label={`Smart Streak partner @${partner.username}`}
        >
          <Flame className="pointer-events-none absolute -right-6 -bottom-8 size-56 opacity-[0.08]" strokeWidth={1.2} aria-hidden="true" />
          <div className="relative z-10">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <UserAvatar name={partner.username} className="size-14 text-base ring-2 ring-primary-foreground/20" />
                <div>
                  <p className="text-xl font-semibold tracking-tight">@{partner.username}</p>
                  <p className="mt-0.5 text-sm text-primary-foreground/70">Partners since {formatDateLong(partner.connected_on)}</p>
                </div>
              </div>
              <span
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold',
                  partner.saved_today ? 'bg-flame text-flame-foreground' : 'bg-primary-foreground/12 text-primary-foreground',
                )}
              >
                {partner.saved_today ? <Flame className="size-3.5" aria-hidden="true" /> : <Clock className="size-3.5" aria-hidden="true" />}
                {partner.saved_today ? 'Saved today' : 'Not saved yet today'}
              </span>
            </div>
            <dl className="mt-6 grid grid-cols-2 gap-3">
              <div className="rounded-2xl bg-primary-foreground/8 px-4 py-3">
                <dt className="text-xs text-primary-foreground/60">Shared streak</dt>
                <dd className="mt-1 flex items-center gap-1.5 text-2xl font-semibold tabular-nums">
                  <Flame className="size-5 text-flame" aria-hidden="true" />
                  {partner.shared_streak}{' '}
                  <span className="text-sm font-normal text-primary-foreground/70">{pluralize(partner.shared_streak, 'day')}</span>
                </dd>
              </div>
              <div className="rounded-2xl bg-primary-foreground/8 px-4 py-3">
                <dt className="text-xs text-primary-foreground/60">Their saved days</dt>
                <dd className="mt-1 text-2xl font-semibold tabular-nums">
                  {partner.saved_dates_this_month.length}{' '}
                  <span className="text-sm font-normal text-primary-foreground/70">this month</span>
                </dd>
              </div>
            </dl>
            <button
              type="button"
              className="mt-4 text-xs text-primary-foreground/60 underline-offset-4 hover:underline"
              disabled={busy !== null}
              onClick={() => {
                if (window.confirm(`Block @${partner.username}? This ends your partnership and can't be undone here.`)) {
                  void respond(partner.id, 'blocked', partner.username)
                }
              }}
            >
              End partnership and block
            </button>
          </div>
        </section>
      ))}

      {incoming.length > 0 ? (
        <section className="card-surface overflow-hidden" aria-label="Incoming partner requests">
          <div className="flex items-center justify-between gap-2 border-b border-border px-5 py-4">
            <h2 className="text-base font-semibold tracking-tight">Partner requests</h2>
            <span className="rounded-full bg-flame/12 px-2.5 py-0.5 text-xs font-medium text-flame-ink">
              {incoming.length} waiting
            </span>
          </div>
          <ul className="divide-y divide-border">
            {incoming.map((request) => (
              <li
                key={request.id}
                className="flex flex-wrap items-center justify-between gap-3 px-5 py-4"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <UserAvatar name={request.username} className="size-10" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">@{request.username}</p>
                    <p className="text-xs text-muted-foreground">
                      Wants to be your Smart Streak partner · {relativeTime(request.sent_at)}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    className="h-9 rounded-xl bg-card px-3 text-xs"
                    onClick={() => respond(request.id, 'declined', request.username)}
                    disabled={busy !== null}
                  >
                    <X aria-hidden="true" />
                    Decline
                  </Button>
                  <Button
                    className="h-9 rounded-xl px-3 text-xs"
                    onClick={() => respond(request.id, 'accepted', request.username)}
                    disabled={busy !== null}
                  >
                    {busy === `request-${request.id}` ? (
                      <LoaderCircle className="animate-spin" aria-hidden="true" />
                    ) : (
                      <UserPlus aria-hidden="true" />
                    )}
                    Accept
                  </Button>
                  <Button
                    variant="ghost"
                    className="h-9 rounded-xl px-2 text-xs text-muted-foreground"
                    onClick={() => respond(request.id, 'blocked', request.username)}
                    disabled={busy !== null}
                  >
                    Block
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {outgoing.length > 0 ? (
        <section className="card-surface p-5 sm:p-6" aria-label="Sent partner requests">
          <h2 className="text-base font-semibold tracking-tight">Requests you sent</h2>
          <ul className="mt-3 flex flex-col gap-2">
            {outgoing.map((request) => (
              <li
                key={request.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-border px-3.5 py-2.5"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <UserAvatar name={request.username} className="size-8 text-xs" />
                  <span className="truncate text-sm font-medium">@{request.username}</span>
                </div>
                <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-warning/12 px-2.5 py-1 text-xs font-medium text-warning">
                  <Clock className="size-3.5" aria-hidden="true" />
                  Pending · {relativeTime(request.sent_at)}
                </span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section className="card-surface p-5 sm:p-6" aria-label="Find a partner">
        <div className="flex flex-col gap-1.5">
          <h2 className="text-base font-semibold tracking-tight">Find a partner</h2>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Search by username, or pick one of the savers below.
          </p>
        </div>

        <form
          className="mt-4 flex gap-2"
          onSubmit={(event) => {
            event.preventDefault()
            setSearchTerm(queryInput.trim().replace(/^@/, '').toLowerCase())
          }}
          role="search"
        >
          <div className="relative min-w-0 flex-1">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              value={queryInput}
              onChange={(event) => {
                const next = event.target.value
                setQueryInput(next)
                if (next.trim() === '') setSearchTerm('')
              }}
              placeholder="Search by username"
              aria-label="Search by username"
              autoComplete="off"
              className="h-10 rounded-xl pl-9"
            />
          </div>
          <Button type="submit" className="h-10 shrink-0 rounded-xl px-4 text-sm">
            <Search aria-hidden="true" />
            Search
          </Button>
        </form>

        <div className="mt-5">
          {searchError ? (
            <FormAlert tone="error">
              <span>{searchError.message}</span>
            </FormAlert>
          ) : !suggestions ? (
            <Skeleton className="h-16 rounded-xl" />
          ) : suggestions.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border bg-muted/40 px-4 py-8 text-center">
              <p className="text-sm font-medium">{searchTerm ? `No savers match "@${searchTerm}"` : 'No new savers to suggest yet'}</p>
              <p className="mx-auto mt-1 max-w-sm text-xs leading-relaxed text-muted-foreground">
                {searchTerm ? 'Check the spelling and try again.' : 'Share your invite link to bring a friend.'}
              </p>
            </div>
          ) : (
            <ul className="flex flex-col gap-2">
              {suggestions.map(({ username }) => (
                <li key={username} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border px-3.5 py-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <UserAvatar name={username} className="size-10" />
                    <p className="truncate text-sm font-semibold">@{username}</p>
                  </div>
                  <Button
                    variant="outline"
                    className="h-9 shrink-0 rounded-xl bg-card px-3 text-xs"
                    onClick={() => run(username, () => api.invite(username), `Request sent to @${username}`)}
                    disabled={busy !== null}
                  >
                    {busy === username ? <LoaderCircle className="animate-spin" aria-hidden="true" /> : <UserPlus aria-hidden="true" />}
                    Send request
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <section className="card-surface p-5 sm:p-6" aria-label="What your partner can see">
        <h2 className="text-base font-semibold tracking-tight">What a partner sees</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <p className="flex items-center gap-2 text-sm font-medium text-foreground">
              <CircleCheck className="size-4 text-success" aria-hidden="true" />
              Shared with your partner
            </p>
            <ul className="mt-2 flex flex-col gap-1.5 text-sm leading-relaxed text-muted-foreground">
              <li>Your username</li>
              <li>Days you saved this month</li>
              <li>Your shared streak</li>
            </ul>
          </div>
          <div>
            <p className="flex items-center gap-2 text-sm font-medium text-foreground">
              <Lock className="size-4 text-brand" aria-hidden="true" />
              Always private
            </p>
            <ul className="mt-2 flex flex-col gap-1.5 text-sm leading-relaxed text-muted-foreground">
              <li>Deposit amounts, balances, and plan targets</li>
              <li>Receipts and bank references</li>
              <li>Email address and profile details</li>
            </ul>
          </div>
        </div>
      </section>
    </div>
  )
}
