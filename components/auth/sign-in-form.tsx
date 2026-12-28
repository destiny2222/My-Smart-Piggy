'use client'

import { useEffect, useState, useSyncExternalStore } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowRight, LoaderCircle } from 'lucide-react'
import { FormAlert } from '@/components/shared/form-alert'
import { TextField } from '@/components/shared/form-field'
import { PasswordField } from '@/components/shared/password-field'
import { Button } from '@/components/ui/button'
import { auth } from '@/lib/piggy/api'
import { hasSession, setToken } from '@/lib/piggy/client'
import { useSubmit } from '@/lib/piggy/use-form'

// The address does not change while the form is open, so there is nothing to subscribe to.
const subscribe = () => () => {}

export function SignInForm() {
  // Set by the API client when a login has ended.
  const expired = useSyncExternalStore(
    subscribe,
    () => new URLSearchParams(window.location.search).has('expired'),
    () => false,
  )
  const router = useRouter()
  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const { submitting, error, fieldErrors, submit } = useSubmit()

  useEffect(() => {
    if (hasSession()) router.replace('/dashboard')
  }, [router])

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    void submit(async () => {
      const session = await auth.login(identifier.trim(), password)
      setToken(session.access_token)
      router.replace(session.email_verified ? '/dashboard' : '/verify-email')
    })
  }

  return (
    <>
      <div className="card-surface p-6 sm:p-8">
        <div className="mb-6">
          <h1 className="text-2xl font-semibold tracking-tight">Welcome back</h1>
          <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
            Pick your streak up where you left it.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
          {error ? (
            <FormAlert>
              <span>{error}</span>
            </FormAlert>
          ) : expired ? (
            <FormAlert tone="info">
              <span>You’ve been signed out. Please sign in again to continue.</span>
            </FormAlert>
          ) : null}

          <TextField
            id="identifier"
            label="Email or username"
            autoComplete="username"
            placeholder="you@example.com or your username"
            value={identifier}
            onChange={(event) => setIdentifier(event.target.value)}
            error={fieldErrors.login}
            required
          />

          <PasswordField
            id="password"
            label="Password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            error={fieldErrors.password}
            required
          />
          <Link href="/forgot-password" className="-mt-2 self-end text-xs font-medium text-brand underline-offset-4 hover:underline">
            Forgot password?
          </Link>

          <Button
            type="submit"
            size="lg"
            className="mt-1 h-11 w-full rounded-xl text-sm"
            disabled={submitting}
          >
            {submitting ? <LoaderCircle className="animate-spin" aria-hidden="true" /> : null}
            {submitting ? 'Signing in…' : 'Sign in'}
            {!submitting ? <ArrowRight aria-hidden="true" /> : null}
          </Button>
        </form>

        <p className="mt-5 text-center text-sm text-muted-foreground">
          New to Smart Piggy?{' '}
          <Link
            href="/sign-up"
            className="font-medium text-brand underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            Create an account
          </Link>
        </p>
      </div>
    </>
  )
}
