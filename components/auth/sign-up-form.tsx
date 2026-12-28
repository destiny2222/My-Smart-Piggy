'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { ArrowLeft, ArrowRight, LoaderCircle, UserPlus } from 'lucide-react'
import { FormAlert } from '@/components/shared/form-alert'
import { TextField } from '@/components/shared/form-field'
import { PasswordField } from '@/components/shared/password-field'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { MIN_DEPOSIT_KOBO } from '@/lib/constants'
import { parseNairaToKobo } from '@/lib/format'
import { auth } from '@/lib/piggy/api'
import { hasSession, setToken } from '@/lib/piggy/client'
import { useSubmit } from '@/lib/piggy/use-form'
import { cn } from '@/lib/utils'

const GOAL_CHIPS = [500, 1000, 2000, 5000]

export function SignUpForm() {
  const router = useRouter()
  const [step, setStep] = useState<1 | 2>(1)
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [consent, setConsent] = useState(false)
  const [dailyGoal, setDailyGoal] = useState('1,000')
  const referralCode = useSearchParams().get('ref') ?? ''
  const { submitting, error, fieldErrors, setFieldErrors, submit } = useSubmit()

  const hasStep1Error = Boolean(fieldErrors.name || fieldErrors.email || fieldErrors.username)
  const currentStep = hasStep1Error ? 1 : step

  useEffect(() => {
    if (hasSession()) router.replace('/dashboard')
  }, [router])

  function validateStep1(): boolean {
    const errors: Record<string, string> = {}
    if (!fullName.trim()) {
      errors.name = 'Enter your full name.'
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errors.email = 'Enter a valid email address.'
    }
    if (!/^[a-z0-9_]{3,20}$/.test(username.trim())) {
      errors.username = 'Use 3–20 lowercase letters, numbers, or underscores.'
    }
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors)
      return false
    }
    setFieldErrors({})
    return true
  }

  function handleNextStep() {
    if (validateStep1()) {
      setStep(2)
    }
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (currentStep === 1) {
      handleNextStep()
      return
    }

    const errors: Record<string, string> = {}
    if (password.length < 8) {
      errors.password = 'Use at least 8 characters.'
    }
    if (password !== confirmation) {
      errors.password_confirmation = 'Passwords do not match.'
    }
    const planned = parseNairaToKobo(dailyGoal)
    if (planned === null || planned < MIN_DEPOSIT_KOBO) {
      errors.planned_amount_kobo = 'Enter a daily goal of ₦500 or more.'
    }
    if (Object.keys(errors).length > 0 || planned === null) {
      setFieldErrors(errors)
      return
    }

    void submit(async () => {
      const session = await auth.register({
        name: fullName.trim(),
        email: email.trim(),
        username: username.trim(),
        planned_amount_kobo: planned,
        password,
        password_confirmation: confirmation,
        consent,
        referral_code: referralCode || undefined,
      })
      setToken(session.access_token)
      router.push('/verify-email')
    })
  }

  return (
    <div className="card-surface p-6 sm:p-8">
      <div className="mb-5">
        <div className="mb-3 flex items-center justify-between gap-3">
          <span className="text-xs font-medium text-muted-foreground">
            Step {currentStep} of 2 · {currentStep === 1 ? 'Your details' : 'Security & goal'}
          </span>
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span className="h-1.5 w-7 rounded-full bg-brand transition-colors" />
            <span
              className={cn(
                'h-1.5 w-7 rounded-full transition-colors',
                currentStep === 2 ? 'bg-brand' : 'bg-muted',
              )}
            />
          </div>
        </div>
        <h1 className="text-2xl font-semibold tracking-tight">Create your account</h1>
        <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
          {currentStep === 1
            ? 'Start with your name, email, and a unique username.'
            : 'Secure your account and set your daily saving goal.'}
        </p>
      </div>

      {referralCode ? (
        <div className="mb-5 flex items-start gap-3 rounded-xl border border-brand/20 bg-brand/6 px-3.5 py-3 text-sm leading-relaxed">
          <UserPlus className="mt-0.5 size-4 shrink-0 text-brand" aria-hidden="true" />
          <p className="text-foreground">
            A friend invited you to save together. Once your email is verified, you&apos;ll get a partner request from them.
          </p>
        </div>
      ) : null}

      <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
        {error ? (
          <FormAlert>
            <span>{error}</span>
          </FormAlert>
        ) : null}

        {currentStep === 1 ? (
          <>
            <TextField
              id="fullName"
              label="Full name"
              autoComplete="name"
              placeholder="Ada Obi"
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
              error={fieldErrors.name}
              required
            />

            <TextField
              id="email"
              label="Email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              error={fieldErrors.email}
              required
            />

            <TextField
              id="username"
              label="Username"
              autoComplete="username"
              placeholder="ada01"
              value={username}
              onChange={(event) => setUsername(event.target.value.toLowerCase())}
              error={fieldErrors.username}
              hint="3–20 characters: lowercase letters, numbers, and underscores. Friends use this to find you."
              required
            />

            <Button
              type="submit"
              size="lg"
              className="mt-1 h-11 w-full rounded-xl text-sm"
            >
              Continue
              <ArrowRight aria-hidden="true" />
            </Button>
          </>
        ) : (
          <>
            <PasswordField
              id="password"
              label="Password"
              autoComplete="new-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              error={fieldErrors.password}
              hint="At least 8 characters."
              required
            />
            <PasswordField
              id="password_confirmation"
              label="Confirm password"
              autoComplete="new-password"
              value={confirmation}
              onChange={(event) => setConfirmation(event.target.value)}
              error={fieldErrors.password_confirmation}
              required
            />

            <div>
              <Label htmlFor="dailyGoal" className="mb-1.5 text-sm font-medium text-foreground">
                Daily saving goal
              </Label>
              <div className="relative">
                <span
                  className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-sm text-muted-foreground"
                  aria-hidden="true"
                >
                  ₦
                </span>
                <Input
                  id="dailyGoal"
                  inputMode="numeric"
                  value={dailyGoal}
                  onChange={(event) => setDailyGoal(event.target.value)}
                  aria-invalid={fieldErrors.planned_amount_kobo ? true : undefined}
                  aria-describedby={fieldErrors.planned_amount_kobo ? 'dailyGoal-error' : 'dailyGoal-hint'}
                  className="h-10 rounded-xl pl-7 tabular-nums"
                  required
                />
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {GOAL_CHIPS.map((amount) => (
                  <button
                    key={amount}
                    type="button"
                    onClick={() => setDailyGoal(amount.toLocaleString('en-NG'))}
                    className={cn(
                      'rounded-full border px-3 py-1 text-xs font-medium tabular-nums transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50',
                      dailyGoal === amount.toLocaleString('en-NG')
                        ? 'border-brand/40 bg-brand/10 text-brand'
                        : 'border-border text-muted-foreground hover:border-brand/30 hover:text-foreground',
                    )}
                    aria-pressed={dailyGoal === amount.toLocaleString('en-NG')}
                  >
                    ₦{amount.toLocaleString('en-NG')}
                  </button>
                ))}
              </div>
              {fieldErrors.planned_amount_kobo ? (
                <p id="dailyGoal-error" className="field-error">
                  {fieldErrors.planned_amount_kobo}
                </p>
              ) : (
                <p id="dailyGoal-hint" className="field-hint">
                  Sets the target for your plan. Deposits start from ₦500 a day.
                </p>
              )}
            </div>

            <label className="flex items-start gap-2.5 text-xs leading-relaxed text-muted-foreground">
              <input
                type="checkbox"
                checked={consent}
                onChange={(event) => setConsent(event.target.checked)}
                className="mt-0.5 size-4 accent-[var(--primary)]"
              />
              <span>I agree to Smart Piggy storing my details and savings records to run my account.</span>
            </label>
            {fieldErrors.consent ? <p className="field-error -mt-2">{fieldErrors.consent}</p> : null}

            <div className="mt-1 flex items-center gap-2.5">
              <Button
                type="button"
                variant="outline"
                size="lg"
                className="h-11 rounded-xl px-4 text-sm"
                onClick={() => {
                  setFieldErrors({})
                  setStep(1)
                }}
                disabled={submitting}
              >
                <ArrowLeft aria-hidden="true" />
                Back
              </Button>
              <Button
                type="submit"
                size="lg"
                className="h-11 flex-1 rounded-xl text-sm"
                disabled={submitting || !consent}
              >
                {submitting ? <LoaderCircle className="animate-spin" aria-hidden="true" /> : null}
                {submitting ? 'Creating account…' : 'Create account'}
                {!submitting ? <ArrowRight aria-hidden="true" /> : null}
              </Button>
            </div>
          </>
        )}

        <p className="text-center text-xs leading-relaxed text-muted-foreground">
          Smart Piggy never asks for your card or bank login.
        </p>
      </form>

      <p className="mt-5 text-center text-sm text-muted-foreground">
        Already saving with us?{' '}
        <Link
          href="/sign-in"
          className="font-medium text-brand underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          Sign in
        </Link>
      </p>
    </div>
  )
}
