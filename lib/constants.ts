export const MIN_DEPOSIT_KOBO = 50_000
export const MAX_RECEIPT_BYTES = 5 * 1024 * 1024
export const RECEIPT_ACCEPT = '.jpg,.jpeg,.png,.webp,.pdf,image/jpeg,image/png,image/webp,application/pdf'
export const RECEIPT_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf']

export const PLAN_OPTIONS = [3, 6, 12] as const

export const MILESTONES = [7, 14, 30, 100] as const

export const LEVELS = [
  { name: 'Baby Smart Champ', thresholdKobo: 50_000 },
  { name: 'Smart Starter', thresholdKobo: 100_000 },
  { name: 'Smart Builder', thresholdKobo: 150_000 },
  { name: 'Smart Achiever', thresholdKobo: 200_000 },
  { name: 'Smart Boss', thresholdKobo: 500_000 },
] as const

export const MAX_REMINDERS = 3
