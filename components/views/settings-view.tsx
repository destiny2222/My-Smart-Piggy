'use client'

import { useEffect, useRef, useState } from 'react'
import { Bell, Camera, Clock, Info, LoaderCircle, Plus, Save, Trash2, UserRound } from 'lucide-react'
import { toast } from 'sonner'
import useSWR, { useSWRConfig } from 'swr'
import { FormAlert } from '@/components/shared/form-alert'
import { TextField } from '@/components/shared/form-field'
import { PageHeader } from '@/components/shared/page-header'
import { PasswordField } from '@/components/shared/password-field'
import { UserAvatar } from '@/components/shared/user-avatar'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Skeleton } from '@/components/ui/skeleton'
import { Switch } from '@/components/ui/switch'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { MAX_REMINDERS, MIN_DEPOSIT_KOBO } from '@/lib/constants'
import { formatDateLong, toDateKey } from '@/lib/dates'
import { parseNairaToKobo } from '@/lib/format'
import { account, auth, notifications } from '@/lib/piggy/api'
import { useAccount } from '@/lib/piggy/hooks'
import { photoUrl } from '@/lib/piggy/photo'
import { currentSubscription, disablePush, enablePush, pushSupported } from '@/lib/piggy/push'
import type { Account, NotificationPreferences } from '@/lib/piggy/types'
import { useSubmit } from '@/lib/piggy/use-form'

const AVATAR_TYPES = ['image/png', 'image/jpeg', 'image/webp']
const AVATAR_MAX_BYTES = 2 * 1024 * 1024
const FALLBACK_REMINDERS = ['08:00', '12:00', '18:00', '21:00']
const READ_ONLY_FIELD = 'cursor-default bg-muted text-muted-foreground'

function ToggleRow({
  id,
  label,
  description,
  checked,
  onCheckedChange,
  disabled,
}: {
  id: string
  label: string
  description: string
  checked: boolean
  onCheckedChange: (checked: boolean) => void
  disabled?: boolean
}) {
  return (
    <div className="flex items-start justify-between gap-4 rounded-2xl border border-border px-4 py-3.5">
      <div className="min-w-0">
        <Label htmlFor={id} className="text-sm font-medium text-foreground">
          {label}
        </Label>
        <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{description}</p>
      </div>
      <Switch id={id} checked={checked} onCheckedChange={onCheckedChange} disabled={disabled} aria-label={label} />
    </div>
  )
}

function ProfileForm({ user }: { user: Account }) {
  const { mutate } = useSWRConfig()
  const [name, setName] = useState(user.name)
  const [phone, setPhone] = useState(user.phone ?? '')
  const [goal, setGoal] = useState(user.planned_amount_kobo ? String(user.planned_amount_kobo / 100) : '')
  const [photo, setPhoto] = useState<File | null>(null)
  const fileInput = useRef<HTMLInputElement>(null)
  const savings = useSubmit()
  const details = useSubmit()

  function saveSavings(event: React.FormEvent) {
    event.preventDefault()
    const planned = parseNairaToKobo(goal)
    if (planned === null || planned < MIN_DEPOSIT_KOBO) {
      savings.setFieldErrors({ planned_amount_kobo: 'Enter ₦500 or more.' })
      return
    }
    void savings.submit(async () => {
      await auth.updateProfile({ planned_amount_kobo: planned })
      await mutate('account')
      toast.success('Saving profile updated')
    })
  }

  function saveDetails(event: React.FormEvent) {
    event.preventDefault()
    void details.submit(async () => {
      // The backend requires the email with every update, so send the current one unchanged.
      await account.updateDetails({ name, email: user.email, phone, photo: photo ?? undefined })
      setPhoto(null)
      await mutate('account')
      toast.success('Details updated')
    })
  }

  function choosePhoto(file: File | undefined) {
    if (!file) return
    if (!AVATAR_TYPES.includes(file.type) || file.size > AVATAR_MAX_BYTES) {
      toast.error('Choose a PNG, JPG or WebP image up to 2 MB.')
      return
    }
    setPhoto(file)
  }

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <section className="card-surface p-5 sm:p-6" aria-label="Saving profile">
        <h2 className="text-base font-semibold tracking-tight">Saving profile</h2>
        <p className="mt-1 text-xs text-muted-foreground">Member since {formatDateLong(toDateKey(user.created_at))}</p>
        <form onSubmit={saveSavings} className="mt-5 flex flex-col gap-4" noValidate>
          {savings.error ? (
            <FormAlert>
              <span>{savings.error}</span>
            </FormAlert>
          ) : null}
          <TextField id="profile-username" label="Username" value={user.username ?? ''} readOnly className={READ_ONLY_FIELD} hint="Partners and the weekly champion list show this. It can't be changed." />
          <TextField id="profile-goal" label="Daily saving goal (₦)" inputMode="numeric" value={goal} onChange={(e) => setGoal(e.target.value)} error={savings.fieldErrors.planned_amount_kobo} />
          <Button type="submit" className="h-10 self-end rounded-xl px-5 text-sm" disabled={savings.submitting}>
            {savings.submitting ? <LoaderCircle className="animate-spin" aria-hidden="true" /> : <Save aria-hidden="true" />}
            Save
          </Button>
        </form>
      </section>

      <section className="card-surface p-5 sm:p-6" aria-label="Your details">
        <div className="flex items-center gap-4">
          <UserAvatar name={user.name} src={photoUrl(user)} className="size-16 text-lg" />
          <input ref={fileInput} type="file" accept={AVATAR_TYPES.join(',')} className="sr-only" onChange={(e) => choosePhoto(e.target.files?.[0])} />
          <Button type="button" variant="outline" className="h-9 rounded-xl bg-card px-3 text-xs" onClick={() => fileInput.current?.click()}>
            <Camera aria-hidden="true" />
            {photo ? photo.name.slice(0, 24) : 'Choose photo'}
          </Button>
        </div>
        <form onSubmit={saveDetails} className="mt-5 flex flex-col gap-4" noValidate>
          {details.error ? (
            <FormAlert>
              <span>{details.error}</span>
            </FormAlert>
          ) : null}
          <TextField id="profile-name" label="Full name" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} error={details.fieldErrors.name} />
          <TextField id="profile-email" label="Email" type="email" value={user.email} readOnly className={READ_ONLY_FIELD} error={details.fieldErrors.email} hint="Your email can't be changed." />
          <TextField id="profile-phone" label="Phone number" type="tel" autoComplete="tel" value={phone} onChange={(e) => setPhone(e.target.value)} error={details.fieldErrors.phone} hint="Required to save these details." />
          <Button type="submit" className="h-10 self-end rounded-xl px-5 text-sm" disabled={details.submitting}>
            {details.submitting ? <LoaderCircle className="animate-spin" aria-hidden="true" /> : <Save aria-hidden="true" />}
            Save details
          </Button>
        </form>
      </section>
    </div>
  )
}

function PasswordForm() {
  const empty = { current_password: '', new_password: '', new_password_confirmation: '' }
  const [form, setForm] = useState(empty)
  const { submitting, error, fieldErrors, submit } = useSubmit()
  const field = (name: keyof typeof empty) => ({
    id: name,
    value: form[name],
    error: fieldErrors[name],
    onChange: (event: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [name]: event.target.value }),
  })

  return (
    <section className="card-surface mt-4 max-w-xl p-5 sm:p-6" aria-label="Change password">
      <h2 className="mb-4 text-base font-semibold tracking-tight">Change password</h2>
      <form
        className="flex flex-col gap-4"
        noValidate
        onSubmit={(event) => {
          event.preventDefault()
          void submit(async () => {
            await account.changePassword(form)
            setForm(empty)
            toast.success('Password changed', { description: 'Your other devices were signed out.' })
          })
        }}
      >
        {error ? (
          <FormAlert>
            <span>{error}</span>
          </FormAlert>
        ) : null}
        <PasswordField label="Current password" autoComplete="current-password" {...field('current_password')} />
        <PasswordField label="New password" autoComplete="new-password" hint="At least 8 characters." {...field('new_password')} />
        <PasswordField label="Confirm new password" autoComplete="new-password" {...field('new_password_confirmation')} />
        <Button type="submit" className="h-10 self-end rounded-xl px-5 text-sm" disabled={submitting}>
          {submitting ? <LoaderCircle className="animate-spin" aria-hidden="true" /> : null}
          Change password
        </Button>
      </form>
    </section>
  )
}

function NotificationForm({ preferences }: { preferences: NotificationPreferences }) {
  const { mutate } = useSWRConfig()
  const [draft, setDraft] = useState(preferences)
  // Push is per device: on here only if this browser is actually subscribed.
  const [push, setPush] = useState(false)
  const { submitting, error, submit } = useSubmit()
  const canPush = pushSupported() && Boolean(preferences.vapid_public_key)

  useEffect(() => {
    void currentSubscription().then((subscription) => setPush(Boolean(subscription) && preferences.push_enabled))
  }, [preferences.push_enabled])

  async function togglePush(on: boolean) {
    try {
      if (on && preferences.vapid_public_key) {
        await enablePush(preferences.vapid_public_key)
        await notifications.updatePreferences({ push_enabled: true })
      } else {
        await disablePush()
      }
      setPush(on)
      setDraft((current) => ({ ...current, push_enabled: on }))
      toast.success(on ? 'Push messages are on for this device' : 'Push messages are off for this device')
    } catch (caught) {
      toast.error(caught instanceof Error ? caught.message : 'Could not change push messages.')
    }
  }

  function save() {
    void submit(async () => {
      await notifications.updatePreferences({
        reminder_times: draft.reminder_times.filter(Boolean),
        email_enabled: draft.email_enabled,
      })
      await mutate('preferences')
      toast.success('Notification settings saved')
    })
  }

  const setTimes = (reminder_times: string[]) => setDraft({ ...draft, reminder_times })

  return (
    <div className="card-surface flex max-w-3xl flex-col gap-3 p-5 sm:p-6">
      {error ? (
        <FormAlert>
          <span>{error}</span>
        </FormAlert>
      ) : null}
      <ToggleRow
        id="pref-push"
        label="Push notifications"
        description={canPush ? 'Reminders, partner saves and deposit decisions on this device.' : 'Push messages are not available here yet.'}
        checked={push}
        disabled={!canPush}
        onCheckedChange={(checked) => void togglePush(checked)}
      />
      <ToggleRow
        id="pref-email"
        label="Email notifications"
        description="Deposit decisions, milestones and partner activity by email."
        checked={draft.email_enabled}
        onCheckedChange={(email_enabled) => setDraft({ ...draft, email_enabled })}
      />

      <div className="rounded-2xl border border-border px-4 py-4">
        <h3 className="flex items-center gap-2 text-sm font-medium">
          <Clock className="size-4 text-brand" aria-hidden="true" />
          Daily saving reminders
        </h3>
        <p className="mt-1 text-xs text-muted-foreground">Up to three a day, in West Africa Time.</p>
        <div className="mt-4 flex flex-col gap-2">
          {draft.reminder_times.map((time, index) => (
            <div key={index} className="flex items-center gap-2">
              <Label htmlFor={`reminder-${index}`} className="w-24 shrink-0 text-xs font-normal text-muted-foreground">
                Reminder {index + 1}
              </Label>
              <Input
                id={`reminder-${index}`}
                type="time"
                value={time}
                onChange={(event) => setTimes(draft.reminder_times.map((item, i) => (i === index ? event.target.value : item)))}
                className="h-10 w-32 rounded-xl tabular-nums"
              />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="size-9 rounded-xl text-muted-foreground hover:text-destructive"
                aria-label={`Remove reminder ${index + 1}`}
                onClick={() => setTimes(draft.reminder_times.filter((_, i) => i !== index))}
              >
                <Trash2 aria-hidden="true" />
              </Button>
            </div>
          ))}
        </div>
        <Button
          type="button"
          variant="outline"
          className="mt-3 h-9 rounded-xl bg-card px-3 text-xs"
          disabled={draft.reminder_times.length >= MAX_REMINDERS}
          onClick={() => setTimes([...draft.reminder_times, FALLBACK_REMINDERS.find((time) => !draft.reminder_times.includes(time))!])}
        >
          <Plus aria-hidden="true" />
          Add reminder
        </Button>
      </div>

      <div className="flex items-start gap-2.5 rounded-xl bg-muted/70 px-3.5 py-3 text-xs leading-relaxed text-muted-foreground">
        <Info className="mt-0.5 size-4 shrink-0 text-brand" aria-hidden="true" />
        <span>Everything also appears in your notifications inbox.</span>
      </div>

      <Button type="button" className="h-10 self-end rounded-xl px-5 text-sm" onClick={save} disabled={submitting}>
        {submitting ? <LoaderCircle className="animate-spin" aria-hidden="true" /> : <Save aria-hidden="true" />}
        Save preferences
      </Button>
    </div>
  )
}

export function SettingsView() {
  const { data: user } = useAccount()
  const { data: preferences, error } = useSWR('preferences', notifications.preferences)

  return (
    <div className="flex flex-col gap-6">
      <PageHeader eyebrow="Account" title="Settings" description="Manage your profile details and how Smart Piggy keeps you on track." />
      <Tabs defaultValue="profile" className="gap-5">
        <TabsList className="h-10 rounded-xl bg-muted p-1">
          <TabsTrigger value="profile" className="gap-2 rounded-lg px-4">
            <UserRound className="size-4" aria-hidden="true" />
            Profile
          </TabsTrigger>
          <TabsTrigger value="notifications" className="gap-2 rounded-lg px-4">
            <Bell className="size-4" aria-hidden="true" />
            Notifications
          </TabsTrigger>
        </TabsList>
        <TabsContent value="profile">
          {user ? <ProfileForm user={user} /> : <Skeleton className="h-64 rounded-2xl" />}
          <PasswordForm />
        </TabsContent>
        <TabsContent value="notifications">
          {preferences ? (
            <NotificationForm preferences={preferences} />
          ) : error ? (
            <FormAlert>
              <span>{error.message}</span>
            </FormAlert>
          ) : (
            <Skeleton className="h-64 rounded-2xl" />
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}
