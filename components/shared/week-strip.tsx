import { Flame } from 'lucide-react'
export interface WeekDay {
  date: string
  weekday: string
  dayNumber: number
  saved: boolean
  isToday: boolean
  isFuture: boolean
}
import { cn } from '@/lib/utils'

type DayState = 'saved' | 'missed' | 'today' | 'future'

function stateOf(day: WeekDay): DayState {
  if (day.saved) return 'saved'
  if (day.isFuture) return 'future'
  if (day.isToday) return 'today'
  return 'missed'
}

const STATE_LABEL: Record<DayState, string> = {
  saved: 'saved',
  missed: 'missed',
  today: 'not saved yet',
  future: 'upcoming',
}

export function WeekStrip({
  days,
  accent = 'flame',
  size = 'md',
  className,
}: {
  days: WeekDay[]
  accent?: 'flame' | 'brand'
  size?: 'sm' | 'md'
  className?: string
}) {
  const tile =
    size === 'sm'
      ? 'aspect-square w-full max-w-8 rounded-lg text-xs'
      : 'aspect-square w-full max-w-10 rounded-xl text-sm'
  const icon = size === 'sm' ? 'size-3.5' : 'size-4'
  const savedTone =
    accent === 'flame'
      ? 'bg-flame text-flame-foreground'
      : 'bg-primary text-primary-foreground'

  return (
    <ol
      className={cn('flex w-full items-start gap-1 sm:gap-1.5', className)}
      aria-label="Saving days this week"
    >
      {days.map((day) => {
        const state = stateOf(day)
        return (
          <li key={day.date} className="flex min-w-0 flex-1 flex-col items-center gap-1.5">
            <span
              className={cn(
                'text-[11px] font-medium',
                day.isToday ? 'text-foreground' : 'text-muted-foreground',
              )}
            >
              {day.weekday}
            </span>
            <span
              role="img"
              aria-label={`${day.weekday} ${day.dayNumber}: ${STATE_LABEL[state]}`}
              className={cn(
                'flex items-center justify-center font-semibold tabular-nums transition-colors',
                tile,
                state === 'saved' && savedTone,
                state === 'missed' && 'bg-muted text-muted-foreground/70',
                state === 'today' && 'border-2 border-dashed border-primary/45 text-primary',
                state === 'future' && 'border border-dashed border-border text-muted-foreground/60',
              )}
            >
              {state === 'saved' ? (
                <Flame className={icon} strokeWidth={2.2} aria-hidden="true" />
              ) : (
                day.dayNumber
              )}
            </span>
          </li>
        )
      })}
    </ol>
  )
}
