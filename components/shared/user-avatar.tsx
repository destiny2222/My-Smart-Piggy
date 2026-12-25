import { initialsOf } from '@/lib/format'
import { cn } from '@/lib/utils'

const TONES = [
  'bg-brand/10 text-brand',
  'bg-flame/12 text-flame-ink',
  'bg-chart-4/12 text-chart-4',
  'bg-success/12 text-success',
  'bg-warning/15 text-warning',
]

function toneFor(name: string): string {
  let sum = 0
  for (const char of name) sum += char.charCodeAt(0)
  return TONES[sum % TONES.length]
}

export function UserAvatar({
  name,
  src,
  className,
}: {
  name: string
  src?: string | null
  className?: string
}) {
  return (
    <span
      className={cn(
        'relative flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full text-sm font-semibold select-none',
        !src && toneFor(name),
        className,
      )}
      aria-hidden="true"
    >
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt="" className="size-full object-cover" />
      ) : (
        initialsOf(name)
      )}
    </span>
  )
}
