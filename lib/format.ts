/** Formats an amount stored in kobo as Naira, e.g. 5650000 -> ₦56,500 */
export function formatNaira(kobo: number, options: { showDecimals?: boolean } = {}): string {
  const rounded = Math.round(kobo)
  const showFraction = options.showDecimals === true || rounded % 100 !== 0
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    minimumFractionDigits: showFraction ? 2 : 0,
    maximumFractionDigits: showFraction ? 2 : 0,
  }).format(rounded / 100)
}

/** Formats kobo as a plain grouped number without the currency symbol. */
export function formatAmountNumber(kobo: number): string {
  const rounded = Math.round(kobo)
  return new Intl.NumberFormat('en-NG', {
    minimumFractionDigits: rounded % 100 === 0 ? 0 : 2,
    maximumFractionDigits: rounded % 100 === 0 ? 0 : 2,
  }).format(rounded / 100)
}

/** Parses free-form Naira input (e.g. "1,500" or "₦2000") to kobo, or null when invalid. */
export function parseNairaToKobo(input: string): number | null {
  const cleaned = input.replace(/[₦,\s]/g, '')
  if (!/^\d+(\.\d{1,2})?$/.test(cleaned)) return null
  const naira = Number(cleaned)
  if (!Number.isFinite(naira) || naira <= 0) return null
  return Math.round(naira * 100)
}

export function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return '?'
  const first = parts[0][0] ?? ''
  const second = parts.length > 1 ? parts[parts.length - 1][0] : ''
  return `${first}${second}`.toUpperCase()
}

export function pluralize(count: number, singular: string, plural?: string): string {
  return count === 1 ? singular : (plural ?? `${singular}s`)
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}
