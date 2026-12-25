'use client'

import { useState } from 'react'
import { LoaderCircle } from 'lucide-react'
import { toast } from 'sonner'
import { FormAlert } from '@/components/shared/form-alert'
import { TextField } from '@/components/shared/form-field'
import { PasswordField } from '@/components/shared/password-field'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { formatNaira } from '@/lib/format'
import { savings } from '@/lib/piggy/api'
import { useRefresh } from '@/lib/piggy/hooks'
import type { Plan } from '@/lib/piggy/types'
import { useSubmit } from '@/lib/piggy/use-form'

const EMPTY = { bank_name: '', account_number: '', account_name: '', password: '' }

export function WithdrawDialog({ plan, onClose }: { plan: Plan | null; onClose: () => void }) {
  const refresh = useRefresh()
  const [form, setForm] = useState(EMPTY)
  const { submitting, error, fieldErrors, reset, submit } = useSubmit()
  const field = (name: keyof typeof EMPTY) => ({
    id: `withdraw-${name}`,
    value: form[name],
    error: fieldErrors[name],
    onChange: (event: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [name]: event.target.value }),
  })

  function close() {
    setForm(EMPTY)
    reset()
    onClose()
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!plan) return
    void submit(async () => {
      await savings.withdraw({ plan_id: plan.id, ...form })
      toast.success('Withdrawal requested', { description: "We'll notify you once it is paid." })
      close()
      await refresh()
    })
  }

  return (
    <Dialog open={plan !== null} onOpenChange={(open) => !open && close()}>
      <DialogContent className="max-h-[92svh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Withdraw {plan ? formatNaira(plan.total_kobo) : ''}</DialogTitle>
          <DialogDescription>
            The plan&apos;s full amount is paid to this account. Check the details carefully.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
          {error ? (
            <FormAlert>
              <span>{error}</span>
            </FormAlert>
          ) : null}
          <TextField label="Bank name" {...field('bank_name')} />
          <TextField label="Account number" inputMode="numeric" maxLength={10} {...field('account_number')} />
          <TextField label="Account name" {...field('account_name')} />
          <PasswordField label="Your Smart Piggy password" autoComplete="current-password" {...field('password')} />
          <DialogFooter>
            <Button type="button" variant="outline" className="h-10 rounded-xl bg-card px-4 text-sm" onClick={close} disabled={submitting}>
              Cancel
            </Button>
            <Button type="submit" className="h-10 rounded-xl px-5 text-sm" disabled={submitting}>
              {submitting ? <LoaderCircle className="animate-spin" aria-hidden="true" /> : null}
              Request withdrawal
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
