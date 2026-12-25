import { LEVELS } from '@/lib/constants'
import { formatNaira } from '@/lib/format'
import type { Level } from '@/lib/piggy/types'
import { cn } from '@/lib/utils'

/**
 * The month's level, the next one and the ladder. After a streak reset the level counts only
 * newer deposits, so the progress bar is shown only when the month's total agrees with it.
 */
export function LevelProgress({ level, totalKobo }: { level: Level | null; totalKobo: number }) {
  const index = LEVELS.findIndex((item) => item.name === level)
  const next = LEVELS[index + 1]
  const matches = LEVELS.filter((item) => totalKobo >= item.thresholdKobo).length === index + 1
  const percent = next ? Math.floor((totalKobo / next.thresholdKobo) * 100) : 100

  return (
    <div>
      <p className="text-xs leading-relaxed text-muted-foreground">
        {next ? `Next: ${next.name} at ${formatNaira(next.thresholdKobo)} this month` : 'Top level reached this month.'}
      </p>
      {next && matches ? (
        <div
          className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted"
          role="progressbar"
          aria-label={`Progress toward ${next.name}`}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percent}
        >
          <div className="h-full rounded-full bg-warning" style={{ width: `${percent}%` }} />
        </div>
      ) : null}
      <ol className="mt-3 flex flex-wrap gap-1.5" aria-label="Level ladder">
        {LEVELS.map((item, position) => (
          <li
            key={item.name}
            className={cn(
              'rounded-full px-2.5 py-1 text-[11px] font-medium',
              position <= index ? 'bg-warning/15 text-warning' : 'bg-muted text-muted-foreground',
            )}
          >
            {item.name}
          </li>
        ))}
      </ol>
    </div>
  )
}
