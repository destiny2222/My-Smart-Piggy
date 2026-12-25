'use client'

import { useEffect, useState } from 'react'
import { FileText, LoaderCircle, Upload, X } from 'lucide-react'
import { toast } from 'sonner'
import { FormAlert } from '@/components/shared/form-alert'
import { TextField } from '@/components/shared/form-field'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  MAX_RECEIPT_BYTES,
  MIN_DEPOSIT_KOBO,
  RECEIPT_ACCEPT,
  RECEIPT_TYPES,
} from '@/lib/constants'
import { isDateKey, toDateKey } from '@/lib/dates'
import { savings } from '@/lib/piggy/api'
import { useDashboard, usePlans, useRefresh } from '@/lib/piggy/hooks'
import { useSubmit } from '@/lib/piggy/use-form'
import { formatNaira, parseNairaToKobo } from '@/lib/format'
import type { Deposit } from '@/lib/piggy/types'
import { cn } from '@/lib/utils'

const AMOUNT_CHIPS = [500, 1000, 2000, 5000]

export function DepositDialog({
  open,
  onClose,
  previous,
}: {
  open: boolean
  onClose: () => void
  /** A rejected deposit being corrected: the same bank reference may be sent again. */
  previous?: Deposit | null
}) {
  const { data: dashboard } = useDashboard()
  const { data: plans } = usePlans()
  const refresh = useRefresh()
  const [amountInput, setAmountInput] = useState('1,000')
  const [transferDate, setTransferDate] = useState(toDateKey)
  const [bankReference, setBankReference] = useState('')
  const [receiptFile, setReceiptFile] = useState<File | null>(null)
  const [receiptPreview, setReceiptPreview] = useState<string | null>(null)
  const [submittedAmountKobo, setSubmittedAmountKobo] = useState<number | null>(null)
  const { submitting, error, fieldErrors, setFieldErrors, reset, submit } = useSubmit()
  const today = toDateKey()
  // A transfer made before a plan unlocked can still be uploaded afterwards.
  const earliest = plans?.filter((plan) => plan.status !== 'withdrawn').map((plan) => plan.start_date).sort()[0]
  const bank = dashboard?.bank_account
  const bankReady = Boolean(bank?.account_number)

  useEffect(() => {
    if (!open) return
    setAmountInput(previous ? String(previous.amount_kobo / 100) : '1,000')
    setTransferDate(previous?.date ?? toDateKey())
    setBankReference(previous?.reference ?? '')
    setReceiptFile(null)
    setReceiptPreview(null)
    setSubmittedAmountKobo(null)
    reset()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, previous])

  useEffect(() => {
    return () => {
      if (receiptPreview) URL.revokeObjectURL(receiptPreview)
    }
  }, [receiptPreview])

  function handleFile(file: File | null) {
    setFieldErrors((current) => {
      const next = { ...current }
      delete next.receipt
      return next
    })
    if (!file) {
      setReceiptFile(null)
      setReceiptPreview(null)
      return
    }
    if (!RECEIPT_TYPES.includes(file.type)) {
      setReceiptFile(null)
      setReceiptPreview(null)
      setFieldErrors((current) => ({ ...current, receipt: 'Receipt must be a JPG, PNG, WebP or PDF file.' }))
      return
    }
    if (file.size > MAX_RECEIPT_BYTES) {
      setReceiptFile(null)
      setReceiptPreview(null)
      setFieldErrors((current) => ({ ...current, receipt: 'Receipt must be 5 MB or smaller.' }))
      return
    }
    setReceiptFile(file)
    setReceiptPreview(file.type.startsWith('image/') ? URL.createObjectURL(file) : null)
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    reset()
    const errors: Record<string, string> = {}
    const amountKobo = parseNairaToKobo(amountInput)
    if (amountKobo === null || amountKobo < MIN_DEPOSIT_KOBO) errors.amount_kobo = 'Enter an amount of ₦500 or more.'
    if (!isDateKey(transferDate)) errors.transfer_date = 'Choose the date you made the transfer.'
    else if (transferDate > today) errors.transfer_date = "Transfer date can't be in the future."
    if (!bankReference.trim()) errors.bank_reference = 'Enter the reference printed on your bank receipt.'
    if (!receiptFile) errors.receipt = 'Attach a photo or PDF of your bank receipt.'
    if (Object.keys(errors).length > 0 || !amountKobo || !receiptFile) {
      setFieldErrors(errors)
      return
    }

    void submit(async () => {
      await savings.deposit({
        amount_kobo: amountKobo,
        transfer_date: transferDate,
        bank_reference: bankReference.trim(),
        receipt: receiptFile,
      })
      toast.success('Deposit submitted for review', {
        description: `${formatNaira(amountKobo)} is in the queue. We'll notify you once it is checked.`,
      })
      setSubmittedAmountKobo(amountKobo)
      await refresh()
    })
  }

  function handleResetForAnother() {
    setSubmittedAmountKobo(null)
    setAmountInput('1,000')
    setTransferDate(toDateKey())
    setBankReference('')
    setReceiptFile(null)
    setReceiptPreview(null)
    reset()
  }

  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent className="max-h-[92svh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{submittedAmountKobo !== null ? 'Deposit submitted' : 'Make a deposit'}</DialogTitle>
          <DialogDescription>
            {submittedAmountKobo !== null
              ? 'Your transfer receipt has been received and queued for verification.'
              : 'Transfer the money to the Smart Piggy account first, then record it here. A reviewer checks every receipt before it counts.'}
          </DialogDescription>
        </DialogHeader>

        {submittedAmountKobo !== null ? (
          <div className="flex flex-col gap-4">
            <FormAlert tone="success">
              <p className="font-medium text-foreground">
                {formatNaira(submittedAmountKobo)} deposit submitted for review
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Reference <span className="font-mono">{bankReference.trim()}</span> is in the queue. We&apos;ll notify you as soon as a reviewer approves it.
              </p>
            </FormAlert>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                className="h-10 rounded-xl bg-card px-4 text-sm"
                onClick={handleResetForAnother}
              >
                Make another deposit
              </Button>
              <Button type="button" className="h-10 rounded-xl px-5 text-sm" onClick={onClose}>
                Done
              </Button>
            </DialogFooter>
          </div>
        ) : (
          <>

        {dashboard ? (
          bankReady ? (
            <dl className="rounded-xl border border-brand/20 bg-brand/6 px-3.5 py-3 text-sm">
              <dt className="text-xs text-muted-foreground">Transfer to</dt>
              <dd className="font-mono text-base font-semibold">{bank?.account_number}</dd>
              <dd className="text-xs text-muted-foreground">{bank?.bank_name} · {bank?.account_name}</dd>
            </dl>
          ) : (
            <FormAlert tone="warning">
              <span>Our bank details are not available yet. Please don&apos;t transfer any money until they appear here.</span>
            </FormAlert>
          )
        ) : null}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
          {error ? (
            <FormAlert>
              <span>{error}</span>
            </FormAlert>
          ) : null}

          <div>
            <Label htmlFor="deposit-amount" className="mb-1.5 text-sm font-medium text-foreground">
              Amount
            </Label>
            <div className="relative">
              <span
                className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-sm text-muted-foreground"
                aria-hidden="true"
              >
                ₦
              </span>
              <Input
                id="deposit-amount"
                inputMode="numeric"
                value={amountInput}
                onChange={(event) => setAmountInput(event.target.value)}
                aria-invalid={fieldErrors.amount_kobo ? true : undefined}
                aria-describedby={fieldErrors.amount_kobo ? 'deposit-amount-error' : 'deposit-amount-hint'}
                className="h-11 rounded-xl pl-7 text-base font-semibold tabular-nums"
              />
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {AMOUNT_CHIPS.map((amount) => {
                const label = amount.toLocaleString('en-NG')
                return (
                  <button
                    key={amount}
                    type="button"
                    onClick={() => setAmountInput(label)}
                    aria-pressed={amountInput === label}
                    className={cn(
                      'rounded-full border px-3 py-1 text-xs font-medium tabular-nums transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50',
                      amountInput === label
                        ? 'border-brand/40 bg-brand/10 text-brand'
                        : 'border-border text-muted-foreground hover:border-brand/30 hover:text-foreground',
                    )}
                  >
                    ₦{label}
                  </button>
                )
              })}
            </div>
            {fieldErrors.amount_kobo ? (
              <p id="deposit-amount-error" className="field-error">
                {fieldErrors.amount_kobo}
              </p>
            ) : (
              <p id="deposit-amount-hint" className="field-hint">
                Minimum deposit is ₦500. Every approved deposit of ₦500+ counts for that day.
              </p>
            )}
          </div>

          <TextField
            id="deposit-date"
            label="Transfer date"
            type="date"
            min={earliest}
            max={today}
            value={transferDate}
            onChange={(event) => setTransferDate(event.target.value)}
            error={fieldErrors.transfer_date}
            hint="The day your bank transfer went through. It counts for that day once approved."
          />

          <TextField
            id="deposit-reference"
            label="Bank reference"
            placeholder="GTB/20261225/884120"
            maxLength={100}
            value={bankReference}
            onChange={(event) => setBankReference(event.target.value.toUpperCase())}
            error={fieldErrors.bank_reference}
            className="font-mono text-sm"
            />
          <p className="-mt-2 text-xs leading-relaxed text-muted-foreground">
            The reference printed on your receipt or bank alert. Each reference can only be used
            once.
          </p>

          <div>
            <Label htmlFor="deposit-receipt" className="mb-1.5 text-sm font-medium text-foreground">
              Receipt
            </Label>
            <label
              htmlFor="deposit-receipt"
              onDragOver={(event) => event.preventDefault()}
              onDrop={(event) => {
                event.preventDefault()
                handleFile(event.dataTransfer.files?.[0] ?? null)
              }}
              className={cn(
                'flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed px-4 py-6 text-center transition-colors focus-within:ring-3 focus-within:ring-ring/50 hover:bg-accent/50',
                fieldErrors.receipt ? 'border-destructive/50 bg-destructive/5' : 'border-input',
              )}
            >
              {receiptFile ? (
                <span className="flex w-full items-center gap-3 text-left">
                  {receiptPreview ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={receiptPreview}
                      alt="Selected receipt preview"
                      className="size-14 shrink-0 rounded-lg border border-border object-cover"
                    />
                  ) : (
                    <span className="flex size-14 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                      <FileText className="size-6" aria-hidden="true" />
                    </span>
                  )}
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium">{receiptFile.name}</span>
                    <span className="block text-xs text-muted-foreground">
                      {Math.max(1, Math.round(receiptFile.size / 1024))} KB · click to replace
                    </span>
                  </span>
                  <button
                    type="button"
                    onClick={(event) => {
                      event.preventDefault()
                      event.stopPropagation()
                      handleFile(null)
                    }}
                    aria-label="Remove receipt"
                    className="flex size-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors outline-none hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
                  >
                    <X className="size-4" aria-hidden="true" />
                  </button>
                </span>
              ) : (
                <>
                  <span className="flex size-10 items-center justify-center rounded-xl bg-brand/10 text-brand">
                    <Upload className="size-5" aria-hidden="true" />
                  </span>
                  <span className="text-sm font-medium">Upload your receipt</span>
                  <span className="text-xs text-muted-foreground">
                    JPG, PNG, WebP or PDF · up to 5 MB · or drag it here
                  </span>
                </>
              )}
              <input
                id="deposit-receipt"
                type="file"
                accept={RECEIPT_ACCEPT}
                className="sr-only"
                onChange={(event) => handleFile(event.target.files?.[0] ?? null)}
              />
            </label>
            {fieldErrors.receipt ? (
              <p className="field-error">{fieldErrors.receipt}</p>
            ) : null}
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              className="h-10 rounded-xl bg-card px-4 text-sm"
              onClick={onClose}
              disabled={submitting}
            >
              Cancel
            </Button>
            <Button type="submit" className="h-10 rounded-xl px-5 text-sm" disabled={submitting || !bankReady}>
              {submitting ? (
                <LoaderCircle className="animate-spin" aria-hidden="true" />
              ) : (
                <Upload aria-hidden="true" />
              )}
              {submitting ? 'Submitting…' : 'Submit for review'}
            </Button>
          </DialogFooter>
        </form>
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}
