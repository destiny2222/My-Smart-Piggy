import Link from 'next/link'
import { PiggyBank } from 'lucide-react'
import { cn } from '@/lib/utils'

export function LogoMark({
  className,
  inverted = false,
}: {
  className?: string
  inverted?: boolean
}) {
  return (
    <span
      className={cn(
        'flex size-9 shrink-0 items-center justify-center rounded-xl',
        inverted ? 'bg-primary-foreground/12 text-primary-foreground' : 'bg-primary text-primary-foreground',
        className,
      )}
    >
      <PiggyBank className="size-5" strokeWidth={1.9} aria-hidden="true" />
    </span>
  )
}

export function Logo({
  className,
  inverted = false,
  href = '/',
}: {
  className?: string
  inverted?: boolean
  href?: string
}) {
  return (
    <Link
      href={href}
      className={cn(
        'flex items-center gap-2.5 rounded-lg outline-none focus-visible:ring-3 focus-visible:ring-ring/50',
        className,
      )}
    >
      <LogoMark inverted={inverted} />
      <span
        className={cn(
          'text-[17px] font-semibold tracking-tight',
          inverted ? 'text-primary-foreground' : 'text-foreground',
        )}
      >
        Smart Piggy
      </span>
    </Link>
  )
}
