'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { LoaderCircle } from 'lucide-react'
import { useSWRConfig } from 'swr'
import { FormAlert } from '@/components/shared/form-alert'
import { TextField } from '@/components/shared/form-field'
import { Button } from '@/components/ui/button'
import { auth } from '@/lib/piggy/api'
import { getToken } from '@/lib/piggy/client'
import { useAccount } from '@/lib/piggy/hooks'
import { useSubmit } from '@/lib/piggy/use-form'

/** Accounts from the first version choose a username and give consent before saving. */
export function WelcomeForm() {
  const router = useRouter()
  const { mutate } = useSWRConfig()
  const { data: user } = useAccount()
  const [username, setUsername] = useState('')
  const [consent, setConsent] = useState(false)
  const { submitting, error, fieldErrors, submit } = useSubmit()

  useEffect(() => {
    if (!getToken()) router.replace('/sign-in')
    else if (user && !user.email_verified_at) router.replace('/verify-email')
    else if (user?.username && user.consented_at) router.replace('/dashboard')
  }, [user, router])

  if (!user) return <LoaderCircle className="mx-auto size-6 animate-spin text-brand" aria-label="Loading" />

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    void submit(async () => {
      await auth.updateProfile({
        ...(user?.username ? {} : { username }),
        ...(consent ? { consent: true as const } : {}),
      })
      await mutate('account')
    })
  }

  return (
    <div className="card-surface p-6 sm:p-8">
      <h1 className="text-2xl font-semibold tracking-tight">Finish your account</h1>
      <p className="mt-1.5 mb-6 text-sm leading-relaxed text-muted-foreground">
        Smart Piggy has new features. Add these to keep saving.
      </p>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
        {error ? (
          <FormAlert>
            <span>{error}</span>
          </FormAlert>
        ) : null}
        {!user.username ? (
          <TextField
            id="username"
            label="Username"
            autoComplete="username"
            value={username}
            onChange={(event) => setUsername(event.target.value.toLowerCase())}
            error={fieldErrors.username}
            hint="3–20 letters, numbers or underscores. Friends use this to find you."
          />
        ) : null}
        {!user.consented_at ? (
          <label className="flex items-start gap-2.5 text-sm leading-relaxed text-muted-foreground">
            <input
              type="checkbox"
              checked={consent}
              onChange={(event) => setConsent(event.target.checked)}
              className="mt-0.5 size-4 accent-[var(--primary)]"
            />
            <span>I agree to Smart Piggy storing my details and savings records to run my account.</span>
          </label>
        ) : null}
        <Button type="submit" size="lg" className="h-11 w-full rounded-xl text-sm" disabled={submitting || (!user.consented_at && !consent)}>
          {submitting ? <LoaderCircle className="animate-spin" aria-hidden="true" /> : null}
          Continue
        </Button>
      </form>
    </div>
  )
}
