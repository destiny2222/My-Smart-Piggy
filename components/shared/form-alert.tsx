import { CircleAlert, CircleCheck } from 'lucide-react'
import { cn } from '@/lib/utils'

const TONES = {
  error: 'border-destructive/25 bg-destructive/8 text-destructive',
  warning: 'border-warning/25 bg-warning/10 text-foreground',
  info: 'border-brand/20 bg-brand/6 text-foreground',
  success: 'border-success/25 bg-success/10 text-foreground',
} as const

const ICON_TONES = {
  error: 'text-destructive',
  warning: 'text-warning',
  info: 'text-brand',
  success: 'text-success',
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
  const Icon = tone === 'success' ? CircleCheck : CircleAlert
  return (
    <div
      role="alert"
      className={cn(
        'flex items-start gap-2.5 rounded-xl border px-3.5 py-3 text-sm leading-relaxed',
        TONES[tone],
        className,
      )}
    >
      <Icon className={cn('mt-0.5 size-4 shrink-0', ICON_TONES[tone])} aria-hidden="true" />
      <div className="min-w-0">{children}</div>
    </div>
  )
}
