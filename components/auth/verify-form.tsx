'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { LoaderCircle, MailCheck, RefreshCw } from 'lucide-react'
import { toast } from 'sonner'
import { useSWRConfig } from 'swr'
import { FormAlert } from '@/components/shared/form-alert'
import { TextField } from '@/components/shared/form-field'
import { Button } from '@/components/ui/button'
import { auth } from '@/lib/piggy/api'
import { clearToken, getToken } from '@/lib/piggy/client'
import { useAccount } from '@/lib/piggy/hooks'
import { useSubmit } from '@/lib/piggy/use-form'

export function VerifyForm() {
  const router = useRouter()
  const { mutate } = useSWRConfig()
  const email = useAccount().data?.email
  const [code, setCode] = useState('')
  const [resending, setResending] = useState(false)
  const { submitting, error, fieldErrors, submit } = useSubmit()

  useEffect(() => {
    if (!getToken()) router.replace('/sign-in')
  }, [router])

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    void submit(async () => {
      await auth.verifyEmail(code)
      await mutate(() => true, undefined)
      toast.success('Email verified', { description: 'Welcome to Smart Piggy.' })
      router.replace('/dashboard')
    })
  }

  async function handleResend() {
    if (resending) return
    setResending(true)
    try {
      await auth.resendCode()
      setCode('')
      toast.success('A new code is on its way', { description: 'It lasts 15 minutes.' })
    } catch (caught) {
      toast.error(caught instanceof Error ? caught.message : 'Could not send a new code.')
    } finally {
      setResending(false)
    }
  }

  return (
    <div className="card-surface p-6 sm:p-8">
      <div className="mb-6">
        <span className="mb-3 inline-flex size-11 items-center justify-center rounded-2xl bg-brand/10 text-brand">
          <MailCheck className="size-5" aria-hidden="true" />
        </span>
        <h1 className="text-2xl font-semibold tracking-tight">Check your email</h1>
        <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
          We sent a 6-digit code to <span className="font-medium text-foreground">{email ?? 'your email address'}</span>.
          Enter it to verify your account.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
        {error ? (
          <FormAlert>
            <span>{error}</span>
          </FormAlert>
        ) : null}

        <TextField
          id="verification-code"
          label="6-digit code"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={6}
          placeholder="••••••"
          value={code}
          onChange={(event) => setCode(event.target.value.replace(/\D/g, '').slice(0, 6))}
          error={fieldErrors.code}
          className="h-12 text-center font-mono text-lg tracking-[0.5em]"
          autoFocus
        />

        <Button
          type="submit"
          size="lg"
          className="h-11 w-full rounded-xl text-sm"
          disabled={submitting || code.length !== 6}
        >
          {submitting ? <LoaderCircle className="animate-spin" aria-hidden="true" /> : null}
          {submitting ? 'Verifying…' : 'Verify email'}
        </Button>

        <Button
          type="button"
          variant="ghost"
          className="h-10 w-full rounded-xl text-sm text-muted-foreground"
          onClick={handleResend}
          disabled={resending}
        >
          {resending ? (
            <LoaderCircle className="animate-spin" aria-hidden="true" />
          ) : (
            <RefreshCw aria-hidden="true" />
          )}
          {resending ? 'Sending a new code…' : 'Send a new code'}
        </Button>
      </form>

      <p className="mt-5 text-center text-sm text-muted-foreground">
        Wrong address?{' '}
        <Link
          onClick={() => clearToken()}
          href="/sign-up"
          className="font-medium text-brand underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          Start over
        </Link>
      </p>
    </div>
  )
}
