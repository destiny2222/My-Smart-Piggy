import type { Notification } from './types';

export type Tone = 'success' | 'info' | 'warning' | 'danger';

// System notifications send only a type and message; admin messages (announcement,
// saving_tip, service_notice, offer) also include a `title`.
const KINDS: Record<string, { title: string; tone: Tone; href: string }> = {
  deposit_approved: { title: 'Deposit approved', tone: 'success', href: '/history' },
  deposit_rejected: { title: 'Deposit not approved', tone: 'danger', href: '/history' },
  balance_deducted: { title: 'Balance deducted', tone: 'warning', href: '/history' },
  deduction_cancelled: { title: 'Deduction reversed', tone: 'success', href: '/history' },
  withdrawal_paid: { title: 'Withdrawal paid', tone: 'success', href: '/savings' },
  withdrawal_rejected: { title: 'Withdrawal not paid', tone: 'danger', href: '/savings' },
  connection_request: { title: 'Partner request', tone: 'info', href: '/connect' },
  connection_accepted: { title: 'New partner', tone: 'success', href: '/connect' },
  partner_saved: { title: 'Your partner saved', tone: 'info', href: '/connect' },
  partner_nudge: { title: 'Partner nudge', tone: 'warning', href: '/savings?deposit=1' },
  partner_milestone: { title: 'Shared milestone', tone: 'success', href: '/connect' },
  milestone: { title: 'Streak milestone', tone: 'success', href: '/streak' },
  reminder: { title: 'Time to save', tone: 'warning', href: '/savings?deposit=1' },
  streak_expiring: { title: 'Your streak ends tonight', tone: 'warning', href: '/savings?deposit=1' },
  weekly_report: { title: 'Weekly report', tone: 'info', href: '/reports' },
  monthly_summary: { title: 'Monthly summary', tone: 'info', href: '/reports' },
  announcement: { title: 'Announcement', tone: 'info', href: '/notifications' },
  saving_tip: { title: 'Saving tip', tone: 'info', href: '/notifications' },
  service_notice: { title: 'Service notice', tone: 'warning', href: '/notifications' },
  offer: { title: 'Offer', tone: 'info', href: '/notifications' },
};

export function describe(item: Notification) {
  const kind = KINDS[item.type] ?? { title: 'Smart Piggy', tone: 'info' as Tone, href: '/notifications' };
  return item.title ? { ...kind, title: item.title } : kind;
}
