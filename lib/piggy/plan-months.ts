import { addDays, diffDays } from '@/lib/dates';
import type { Plan } from './types';

export const PLAN_MONTH_DAYS = 31;

/** One 31-day month of a savings plan, counted from the day the plan started. */
export interface PlanMonth {
  plan: Plan;
  /** 1 for the plan's first month. */
  number: number;
  /** Always 31 days, so the last month can run past the unlock date. */
  dates: string[];
}

/** The months of every plan, oldest first. */
export function planMonths(plans: Plan[]): PlanMonth[] {
  return [...plans]
    .sort((a, b) => a.start_date.localeCompare(b.start_date))
    .flatMap((plan) => {
      const length = diffDays(plan.start_date, plan.unlock_date) + 1;
      return Array.from({ length: Math.ceil(length / PLAN_MONTH_DAYS) }, (_, index) => ({
        plan,
        number: index + 1,
        dates: Array.from({ length: PLAN_MONTH_DAYS }, (_, day) =>
          addDays(plan.start_date, index * PLAN_MONTH_DAYS + day),
        ),
      }));
    });
}
