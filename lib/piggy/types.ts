// Response shapes of the Smart Piggy 2.0 API.
// Amounts are whole kobo. Days are YYYY-MM-DD in Africa/Lagos.

export type PlanMonths = 3 | 6 | 12;
export type Level =
  | 'Baby Smart Champ'
  | 'Smart Starter'
  | 'Smart Builder'
  | 'Smart Achiever'
  | 'Smart Boss';

export interface Account {
  id: string;
  name: string;
  email: string;
  username: string | null;
  planned_amount_kobo: number | null;
  consented_at: string | null;
  email_verified_at: string | null;
  phone: string | null;
  profile_picture: string | null;
  created_at: string;
}

export interface Session {
  user: Account;
  email_verified: boolean;
  access_token: string;
}

export interface Plan {
  id: number;
  plan_months: PlanMonths;
  start_date: string;
  unlock_date: string;
  status: 'active' | 'unlocked' | 'withdrawn';
  total_kobo: number;
}

export interface Deposit {
  id: number;
  date: string;
  amount_kobo: number;
  plan_id: number;
  plan_months: PlanMonths;
  unlock_date: string;
  status: 'pending' | 'approved' | 'rejected';
  reference: string;
  rejection_reason: string | null;
  submitted_at: string;
}

export interface Withdrawal {
  id: number;
  plan_id: number;
  amount_kobo: number;
  bank_name: string;
  account_number: string;
  account_name: string;
  status: 'pending' | 'paid' | 'rejected';
  payout_reference: string | null;
  rejection_reason: string | null;
  requested_at: string;
  processed_at: string | null;
}

export interface MonthlyReport {
  month: string;
  total_saved_kobo: number;
  level: Level | null;
}

export interface Dashboard {
  username: string;
  /** Everything held for the customer, including `recorded_payments_kobo`. */
  balance_kobo: number;
  /** Added by an admin, less what was paid back or deducted. In no plan, so it cannot be withdrawn here. */
  recorded_payments_kobo: number;
  pending_kobo: number;
  active_plan: Plan | null;
  withdrawable_plans: Plan[];
  streak: number;
  this_month: MonthlyReport;
  unread_notifications: number;
  invite_link: string;
  /** Fields are null until the backend has its bank details configured. */
  bank_account: {
    bank_name: string | null;
    account_number: string | null;
    account_name: string | null;
  };
  min_deposit_kobo: number;
}

/** From the first version endpoint, so the amount is in naira, not kobo. */
export interface RecordedPayment {
  id: number;
  /** Positive for payouts and deductions too: check `type`. */
  amount_paid: string;
  paid_date: string;
  description: string | null;
  type: 'Deposit' | 'Payout' | 'Deduction';
  status: string;
  created_at: string;
  updated_at: string;
}

export interface Streak {
  current_count: number;
  longest_count: number;
  last_saved_date: string | null;
  saved_today: boolean;
  saved_or_pending_today: boolean;
  calendar: { month: string; days_in_month: number; saved_dates: string[] };
}

export interface Partner {
  id: number;
  username: string;
  connected_on: string;
  shared_streak: number;
  saved_today: boolean;
  saved_dates_this_month: string[];
}

export interface PartnerRequest {
  id: number;
  username: string;
  sent_at: string;
}

export interface PartnerRequests {
  incoming: (PartnerRequest & { message: string })[];
  outgoing: PartnerRequest[];
}

export interface WeeklyReport {
  week_start: string;
  week_end: string;
  days_saved: number;
  out_of: number;
  partners: { username: string; days_saved: number }[];
}

export interface WeeklyChampions {
  week_start: string;
  week_end: string;
  days_saved: number;
  streak: number;
  champions: string[];
}

export interface Notification {
  id: number;
  type: string;
  title?: string | null;
  message: string;
  read_at: string | null;
  created_at: string;
}

export interface NotificationPreferences {
  reminder_times: string[];
  push_enabled: boolean;
  email_enabled: boolean;
  vapid_public_key: string | null;
}

export interface Page<T> {
  data: T[];
  current_page: number;
  last_page: number;
  total: number;
}
