'use client';

import useSWR, { useSWRConfig } from 'swr';
import { addDays, toDateKey, weekDays } from '@/lib/dates';
import { account, notifications, partners, savings, streaks } from './api';
import { getToken } from './client';
import type { Deposit, Notification, Page } from './types';

// One cache key per resource, so a change made on one screen shows on the others.
// Signed-out pages must not ask for the account.
export const useAccount = () =>
  useSWR(typeof window !== 'undefined' && getToken() ? 'account' : null, account.me);
export const useDashboard = () => useSWR('dashboard', savings.dashboard);
export const usePlans = () => useSWR('plans', savings.plans);
export const useWithdrawals = () => useSWR('withdrawals', savings.withdrawals);
export const usePartners = () => useSWR('partners', partners.list);
export const useRecordedPayments = () => useSWR('recorded-payments', account.paymentHistory);
export const useInbox = () => useSWR<Page<Notification>>(['notifications', 1], () => notifications.list(1));
export const useStreak = (month?: string) => useSWR(['streak', month ?? 'now'], () => streaks.mine(month));

/** Every deposit. The API only pages, so filtering and sorting happen here. */
export function useDeposits() {
  return useSWR('deposits', async () => {
    const first = await savings.history(1);
    const rest = await Promise.all(
      Array.from({ length: first.last_page - 1 }, (_, i) => savings.history(i + 2)),
    );
    return [first, ...rest].flatMap((page): Deposit[] => page.data);
  });
}

/** Saved days across several calendar months, for views that don't follow them. */
export const useSavedDates = (months: string[]) =>
  useSWR(months.length ? ['saved-dates', ...months] : null, async () => {
    const results = await Promise.all(months.map((month) => streaks.mine(month)));
    return results.flatMap((streak) => streak.calendar.saved_dates);
  });

/** Saved days of the week containing `day`, which can straddle two months. */
export function useWeekSaved(day = toDateKey()) {
  const days = weekDays(day);
  const months = [...new Set([days[0].slice(0, 7), days[6].slice(0, 7)])];
  const first = useStreak(months[0]);
  const second = useStreak(months[1] ?? months[0]);
  const saved = new Set([
    ...(first.data?.calendar.saved_dates ?? []),
    ...(second.data?.calendar.saved_dates ?? []),
  ]);
  const today = toDateKey();

  return {
    ready: Boolean(first.data && second.data),
    days: days.map((date, index) => ({
      date,
      weekday: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][index],
      dayNumber: Number(date.slice(8)),
      saved: saved.has(date),
      isToday: date === today,
      isFuture: date > today,
    })),
    daysElapsed: days.filter((date) => date <= today).length,
    end: addDays(days[0], 6),
  };
}

/** Refetches everything on screen after something changed. */
export function useRefresh() {
  const { mutate } = useSWRConfig();
  return () => mutate(() => true);
}
