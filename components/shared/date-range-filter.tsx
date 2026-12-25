'use client'

import { useId, useState } from 'react'
import { CalendarDays } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from '@/components/ui/popover'
import { addDays, formatDateLong, formatDateShort, toDateKey } from '@/lib/dates'
import { cn } from '@/lib/utils'

export interface DateRange {
  from: string | null
  to: string | null
}

export const ANY_DATE: DateRange = { from: null, to: null }

export function hasDateRange(range: DateRange): boolean {
  return Boolean(range.from || range.to)
}

/** Adds non-empty `from` / `to` date keys to an API path as query params. */
export function withDateRange(path: string, range: DateRange): string {
  const params = new URLSearchParams()
  if (range.from) params.set('from', range.from)
  if (range.to) params.set('to', range.to)
  const query = params.toString()
  if (!query) return path
  return `${path}${path.includes('?') ? '&' : '?'}${query}`
}

type PresetValue = 'any' | '7' | '30' | '90' | 'custom'

const PRESETS: { value: PresetValue; label: string; days: number | null }[] = [
  { value: 'any', label: 'Any date', days: null },
  { value: '7', label: 'Last 7 days', days: 7 },
  { value: '30', label: 'Last 30 days', days: 30 },
  { value: '90', label: 'Last 90 days', days: 90 },
]

function presetRange(preset: PresetValue, today: string): DateRange {
  const entry = PRESETS.find((item) => item.value === preset)
  if (!entry?.days) return ANY_DATE
  return { from: addDays(today, -(entry.days - 1)), to: today }
}

function detectPreset(range: DateRange, today: string): PresetValue {
  if (!hasDateRange(range)) return 'any'
  for (const preset of PRESETS) {
    const candidate = presetRange(preset.value, today)
    if (candidate.from === range.from && candidate.to === range.to) return preset.value
  }
  return 'custom'
}

function rangeSummary(range: DateRange): string {
  if (!range.from && !range.to) return 'Any date'
  if (range.from && range.to) {
    if (range.from === range.to) return formatDateLong(range.from)
    const sameYear = range.from.slice(0, 4) === range.to.slice(0, 4)
    return sameYear
      ? `${formatDateShort(range.from)} – ${formatDateLong(range.to)}`
      : `${formatDateLong(range.from)} – ${formatDateLong(range.to)}`
  }
  return range.from ? `From ${formatDateLong(range.from)}` : `Until ${formatDateLong(range.to!)}`
}

export function DateRangeFilter({
  value,
  onChange,
  label = 'Filter by date range',
  className,
}: {
  value: DateRange
  onChange: (next: DateRange) => void
  label?: string
  className?: string
}) {
  const inputId = useId()
  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState<DateRange>(value)
  const [preset, setPreset] = useState<PresetValue>('any')

  const today = toDateKey()
  const active = hasDateRange(value)
  const summary = rangeSummary(value)
  const invalid = Boolean(draft.from && draft.to && draft.from > draft.to)

  function handleOpenChange(nextOpen: boolean) {
    if (nextOpen) {
      setDraft(value)
      setPreset(detectPreset(value, today))
    }
    setOpen(nextOpen)
  }

  function choosePreset(next: PresetValue) {
    setDraft(presetRange(next, today))
    setPreset(next)
  }

  function apply() {
    if (invalid) return
    onChange(draft)
    setOpen(false)
  }

  function clear() {
    setDraft(ANY_DATE)
    setPreset('any')
    onChange(ANY_DATE)
    setOpen(false)
  }

  return (
    <Popover open={open} onOpenChange={handleOpenChange}>
      <PopoverTrigger
        render={<button type="button" />}
        aria-label={`${label}: ${summary}`}
        className={cn(
          'inline-flex h-9 shrink-0 items-center gap-1.5 rounded-xl border px-3 text-xs font-medium transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50 data-popup-open:border-brand/40',
          active
            ? 'border-brand/30 bg-brand/6 text-brand hover:bg-brand/10'
            : 'border-border bg-card text-muted-foreground hover:bg-accent hover:text-foreground',
          className,
        )}
      >
        <CalendarDays className="size-3.5 shrink-0" aria-hidden="true" />
        <span className="whitespace-nowrap">{summary}</span>
      </PopoverTrigger>

      <PopoverContent
        align="start"
        sideOffset={6}
        className="w-[min(312px,calc(100vw-2rem))] gap-0 rounded-2xl p-0"
      >
        <div className="border-b border-border px-4 py-3">
          <PopoverTitle className="text-sm font-semibold">Date range</PopoverTitle>
          <PopoverDescription className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
            Filter by the day you made each transfer.
          </PopoverDescription>
        </div>

        <div className="flex flex-col gap-3 px-4 py-3.5">
          <div role="group" aria-label="Quick date ranges" className="grid grid-cols-2 gap-1.5">
            {PRESETS.map((option) => (
              <button
                key={option.value}
                type="button"
                aria-pressed={preset === option.value}
                onClick={() => choosePreset(option.value)}
                className={cn(
                  'rounded-lg px-2.5 py-1.5 text-left text-xs font-medium transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50',
                  preset === option.value
                    ? 'bg-brand/10 text-brand ring-1 ring-brand/25'
                    : 'bg-muted text-muted-foreground hover:text-foreground',
                )}
              >
                {option.label}
              </button>
            ))}
          </div>

          <div className="grid gap-2.5">
            <div>
              <Label
                htmlFor={`${inputId}-from`}
                className="mb-1 block text-xs font-medium text-muted-foreground"
              >
                From
              </Label>
              <Input
                id={`${inputId}-from`}
                type="date"
                value={draft.from ?? ''}
                max={today}
                aria-invalid={invalid || undefined}
                onChange={(event) => {
                  setDraft((current) => ({ ...current, from: event.target.value || null }))
                  setPreset('custom')
                }}
                className="h-9 rounded-lg bg-card tabular-nums"
              />
            </div>
            <div>
              <Label
                htmlFor={`${inputId}-to`}
                className="mb-1 block text-xs font-medium text-muted-foreground"
              >
                To
              </Label>
              <Input
                id={`${inputId}-to`}
                type="date"
                value={draft.to ?? ''}
                max={today}
                aria-invalid={invalid || undefined}
                onChange={(event) => {
                  setDraft((current) => ({ ...current, to: event.target.value || null }))
                  setPreset('custom')
                }}
                className="h-9 rounded-lg bg-card tabular-nums"
              />
            </div>
          </div>

          {invalid ? (
            <p role="alert" className="field-error">
              The start date must be on or before the end date.
            </p>
          ) : null}
        </div>

        <div className="flex items-center justify-between gap-2 border-t border-border px-4 py-3">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="h-8 rounded-lg px-2.5 text-xs text-muted-foreground hover:text-foreground"
            onClick={clear}
            disabled={!active && !hasDateRange(draft)}
          >
            Clear
          </Button>
          <Button
            type="button"
            size="sm"
            className="h-8 rounded-lg px-3.5 text-xs"
            onClick={apply}
            disabled={invalid}
          >
            Apply range
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  )
}
