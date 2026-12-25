import { CircleAlert } from 'lucide-react'
import { cn } from '@/lib/utils'

const TONES = {
  error: 'border-destructive/25 bg-destructive/8 text-destructive',
  warning: 'border-warning/25 bg-warning/10 text-foreground',
  info: 'border-brand/20 bg-brand/6 text-foreground',
} as const

const ICON_TONES = {
  error: 'text-destructive',
  warning: 'text-warning',
  info: 'text-brand',
} as const

export function FormAlert({
  children,
  className,
  tone = 'error',
}: {
  children: React.ReactNode
  className?: string
  tone?: keyof typeof TONES
}) {
  return (
    <div
      role="alert"
      className={cn(
        'flex items-start gap-2.5 rounded-xl border px-3.5 py-3 text-sm leading-relaxed',
        TONES[tone],
        className,
      )}
    >
      <CircleAlert className={cn('mt-0.5 size-4 shrink-0', ICON_TONES[tone])} aria-hidden="true" />
      <div className="min-w-0">{children}</div>
    </div>
  )
}
