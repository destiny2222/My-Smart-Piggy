export const APP_TZ = 'Africa/Lagos'

const dateKeyFormatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: APP_TZ,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
})

function pad(value: number): string {
  return String(value).padStart(2, '0')
}

function utc(key: string): Date {
  return new Date(`${key}T00:00:00Z`)
}

function keyOf(date: Date): string {
  return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`
}

/** Current calendar date in West Africa Time as YYYY-MM-DD. */
export function toDateKey(value: Date | string = new Date()): string {
  const date = typeof value === 'string' ? new Date(value) : value
  return dateKeyFormatter.format(date)
}

export function isDateKey(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const [y, m, d] = value.split('-').map(Number)
  const date = new Date(Date.UTC(y, m - 1, d))
  return date.getUTCFullYear() === y && date.getUTCMonth() === m - 1 && date.getUTCDate() === d
}

export function addDays(key: string, days: number): string {
  const date = utc(key)
  date.setUTCDate(date.getUTCDate() + days)
  return keyOf(date)
}

/** Adds calendar months, clamping to the last day of the target month (e.g. 31 Jan + 1 month = 28/29 Feb). */
export function addMonths(key: string, months: number): string {
  const [y, m, d] = key.split('-').map(Number)
  const total = m - 1 + months
  const targetYear = y + Math.floor(total / 12)
  const targetMonth = ((total % 12) + 12) % 12
  const lastDay = new Date(Date.UTC(targetYear, targetMonth + 1, 0)).getUTCDate()
  return `${targetYear}-${pad(targetMonth + 1)}-${pad(Math.min(d, lastDay))}`
}

/** Whole days from `from` to `to` (positive when `to` is later). */
export function diffDays(from: string, to: string): number {
  return Math.round((utc(to).getTime() - utc(from).getTime()) / 86_400_000)
}

export function minDate(a: string, b: string): string {
  return a <= b ? a : b
}

export function maxDate(a: string, b: string): string {
  return a >= b ? a : b
}

export function clampDate(key: string, min: string, max: string): string {
  return maxDate(minDate(key, max), min)
}

/** Monday = 0 ... Sunday = 6 */
export function weekdayIndexMon(key: string): number {
  return (utc(key).getUTCDay() + 6) % 7
}

export function weekStart(key: string): string {
  return addDays(key, -weekdayIndexMon(key))
}

export function weekDays(key: string): string[] {
  const start = weekStart(key)
  return Array.from({ length: 7 }, (_, index) => addDays(start, index))
}

export function monthKeyOf(key: string): string {
  return key.slice(0, 7)
}

export function monthBounds(month: string): { start: string; end: string } {
  const [year, mon] = month.split('-').map(Number)
  const end = keyOf(new Date(Date.UTC(year, mon, 0)))
  return { start: `${month}-01`, end }
}

export function shiftMonth(month: string, delta: number): string {
  const [year, mon] = month.split('-').map(Number)
  const total = mon - 1 + delta
  const targetYear = year + Math.floor(total / 12)
  const targetMonth = ((total % 12) + 12) % 12
  return `${targetYear}-${pad(targetMonth + 1)}`
}

export function isValidMonthKey(value: unknown): value is string {
  return typeof value === 'string' && /^\d{4}-(0[1-9]|1[0-2])$/.test(value)
}

/** Timestamp for a WAT calendar date at a given local time (WAT is UTC+1 year-round). */
export function timestampAt(dateKey: string, hour: number, minute = 0): string {
  return new Date(`${dateKey}T${pad(hour)}:${pad(minute)}:00+01:00`).toISOString()
}

export function formatDateLong(key: string): string {
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(utc(key))
}

export function formatDateShort(key: string): string {
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
  }).format(utc(key))
}

export function formatWeekdayShort(key: string): string {
  return new Intl.DateTimeFormat('en-GB', { weekday: 'short', timeZone: 'UTC' }).format(utc(key))
}

export function formatMonthLabel(month: string): string {
  return new Intl.DateTimeFormat('en-GB', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(utc(`${month}-01`))
}

export function formatMonthShort(month: string): string {
  return new Intl.DateTimeFormat('en-GB', { month: 'short', timeZone: 'UTC' }).format(
    utc(`${month}-01`),
  )
}

export function relativeTime(timestamp: string, now: number = Date.now()): string {
  const diffMs = now - new Date(timestamp).getTime()
  const minutes = Math.floor(diffMs / 60_000)
  if (minutes < 1) return 'Just now'
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  if (days === 1) return 'Yesterday'
  if (days < 7) return `${days} days ago`
  return formatDateShort(toDateKey(timestamp))
}

export function formatClock(timestamp: string): string {
  return new Intl.DateTimeFormat('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    timeZone: APP_TZ,
  }).format(new Date(timestamp))
}

export function greetingForNow(now: Date = new Date()): string {
  const hour = Number(
    new Intl.DateTimeFormat('en-GB', {
      hour: 'numeric',
      hour12: false,
      timeZone: APP_TZ,
    }).format(now),
  )
  if (hour < 12) return 'Good morning'
  if (hour < 17) return 'Good afternoon'
  return 'Good evening'
}
