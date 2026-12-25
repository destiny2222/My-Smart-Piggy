import type { Notification } from './types';

export type Tone = 'success' | 'info' | 'warning' | 'danger';

// The API sends only a type and a message, so the title, colour and destination come from the type.
const KINDS: Record<string, { title: string; tone: Tone; href: string }> = {
  deposit_approved: { title: 'Deposit approved', tone: 'success', href: '/history' },
  deposit_rejected: { title: 'Deposit not approved', tone: 'danger', href: '/history' },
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
};

export function describe(item: Notification) {
  return KINDS[item.type] ?? { title: 'Smart Piggy', tone: 'info' as Tone, href: '/notifications' };
}
