'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { LoaderCircle } from 'lucide-react'
import { toast } from 'sonner'
import { FormAlert } from '@/components/shared/form-alert'
import { TextField } from '@/components/shared/form-field'
import { PasswordField } from '@/components/shared/password-field'
import { Button } from '@/components/ui/button'
import { account } from '@/lib/piggy/api'
import { useSubmit } from '@/lib/piggy/use-form'

export function ForgotPasswordForm() {
  const router = useRouter()
  const [step, setStep] = useState<'email' | 'reset'>('email')
  const [email, setEmail] = useState('')
  const [otp, setOtp] = useState('')
  const [password, setPassword] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const { submitting, error, fieldErrors, reset, submit } = useSubmit()

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    void submit(async () => {
      if (step === 'email') {
        await account.forgotPassword(email)
        setStep('reset')
        return
      }
      await account.resetPassword({ email, otp, password, password_confirmation: confirmation })
      toast.success('Password changed', { description: 'Sign in with your new password.' })
      router.replace('/sign-in')
    })
  }

  return (
    <div className="card-surface p-6 sm:p-8">
      <h1 className="text-2xl font-semibold tracking-tight">Reset your password</h1>
      <p className="mt-1.5 mb-6 text-sm leading-relaxed text-muted-foreground">
        {step === 'email'
          ? 'Enter your email and we will send you a 6-digit code.'
          : `If ${email} has an account, a code is on its way. It lasts 15 minutes.`}
      </p>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
        {error ? (
          <FormAlert>
            <span>{error}</span>
          </FormAlert>
        ) : null}
        {step === 'email' ? (
          <TextField id="email" label="Email" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} error={fieldErrors.email} />
        ) : (
          <>
            <TextField id="otp" label="6-digit code" inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={otp} onChange={(event) => setOtp(event.target.value.replace(/\D/g, ''))} error={fieldErrors.otp} />
            <PasswordField id="password" label="New password" autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} error={fieldErrors.password} hint="At least 8 characters." />
            <PasswordField id="password_confirmation" label="Confirm new password" autoComplete="new-password" value={confirmation} onChange={(event) => setConfirmation(event.target.value)} />
          </>
        )}
        <Button type="submit" size="lg" className="h-11 w-full rounded-xl text-sm" disabled={submitting}>
          {submitting ? <LoaderCircle className="animate-spin" aria-hidden="true" /> : null}
          {step === 'email' ? 'Send code' : 'Change password'}
        </Button>
        {step === 'reset' ? (
          <button type="button" className="text-xs font-medium text-brand" onClick={() => { reset(); setStep('email') }}>
            Use a different email or resend
          </button>
        ) : null}
      </form>
      <p className="mt-5 text-center text-sm text-muted-foreground">
        <Link href="/sign-in" className="font-medium text-brand underline-offset-4 hover:underline">
          Back to sign in
        </Link>
      </p>
    </div>
  )
}
