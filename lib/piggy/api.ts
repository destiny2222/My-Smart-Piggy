// One function per customer endpoint in the Smart Piggy 2.0 part of API_ENDPOINTS.md.
import { request, requestData } from './client';
import type {
  Account,
  Dashboard,
  Deposit,
  MonthlyReport,
  Notification,
  NotificationPreferences,
  Page,
  Partner,
  PartnerRequests,
  Plan,
  PlanMonths,
  RecordedPayment,
  Session,
  Streak,
  WeeklyChampions,
  WeeklyReport,
  Withdrawal,
} from './types';

export const auth = {
  register: (body: {
    name: string;
    email: string;
    username: string;
    planned_amount_kobo: number;
    password: string;
    password_confirmation: string;
    consent: boolean;
    referral_code?: string;
  }) => request<Session>('/auth/register', { method: 'POST', body }),

  /** `login` is a username or an email address. */
  login: (login: string, password: string) =>
    request<Session>('/auth/login', { method: 'POST', body: { login, password } }),

  verifyEmail: (code: string) => request<void>('/auth/email/verify', { method: 'POST', body: { code } }),
  resendCode: () => request<void>('/auth/email/resend', { method: 'POST' }),

  updateProfile: (body: { username?: string; planned_amount_kobo?: number; consent?: true }) =>
    requestData<Account>('/auth/profile', { method: 'PATCH', body }),

  logout: () => request<void>('/auth/logout', { method: 'POST' }),
};

// The 2.0 API has no "current user", password, name/email or recorded payment endpoints, so
// these use the first version endpoints, which are still supported.
export const account = {
  me: () => request<Account>('/user'),

  /** Money an admin recorded by hand, oldest first. */
  paymentHistory: () => requestData<RecordedPayment[]>('/user/payment-history'),

  /** The backend requires name, email and phone together. */
  updateDetails: (input: { name: string; email: string; phone: string; photo?: File }) => {
    const body = new FormData();
    body.append('_method', 'PUT'); // PHP only reads uploads from a POST
    body.append('name', input.name);
    body.append('email', input.email);
    body.append('phone', input.phone);
    if (input.photo) body.append('profile_picture', input.photo);
    return requestData<Account>('/user/edit-profile', { method: 'POST', body });
  },

  changePassword: (body: { current_password: string; new_password: string; new_password_confirmation: string }) =>
    request<void>('/user/change-password', { method: 'PUT', body }),

  forgotPassword: (email: string) => request<{ message: string }>('/forgot-password', { method: 'POST', body: { email } }),

  resetPassword: (body: { email: string; otp: string; password: string; password_confirmation: string }) =>
    request<{ message: string }>('/reset-password', { method: 'POST', body }),
};

export const savings = {
  dashboard: () => requestData<Dashboard>('/dashboard'),
  plans: () => requestData<Plan[]>('/plans'),
  startPlan: (plan_months: PlanMonths) => requestData<Plan>('/plans', { method: 'POST', body: { plan_months } }),
  history: (page = 1) => request<Page<Deposit>>('/savings/history', { query: { page } }),
  withdrawals: () => requestData<Withdrawal[]>('/withdrawals'),

  deposit: (input: { amount_kobo: number; transfer_date: string; bank_reference: string; receipt: File }) => {
    const body = new FormData();
    body.append('amount_kobo', String(input.amount_kobo));
    body.append('transfer_date', input.transfer_date);
    body.append('bank_reference', input.bank_reference);
    body.append('receipt', input.receipt);
    return requestData<Deposit>('/deposits', { method: 'POST', body });
  },

  withdraw: (body: {
    plan_id: number;
    bank_name: string;
    account_number: string;
    account_name: string;
    password: string;
  }) => requestData<Withdrawal>('/withdrawals', { method: 'POST', body }),
};

export const streaks = {
  mine: (month?: string) => requestData<Streak>('/streaks/me', { query: { month } }),
  reset: () => request<void>('/streaks/reset', { method: 'POST', body: { confirm: true } }),
};

export const partners = {
  list: () => requestData<Partner[]>('/connections'),
  suggestions: (search?: string) =>
    requestData<{ username: string }[]>('/connections/suggestions', { query: { search } }),
  requests: () => requestData<PartnerRequests>('/connections/requests'),
  invite: (username: string) => request<void>('/connections/requests', { method: 'POST', body: { username } }),
  respond: (id: number, status: 'accepted' | 'declined' | 'blocked') =>
    request<void>(`/connections/requests/${id}`, { method: 'PATCH', body: { status } }),
};

export const reports = {
  weekly: (week?: string) => requestData<WeeklyReport>('/reports/weekly', { query: { week } }),
  champions: (week?: string) => requestData<WeeklyChampions>('/champ/weekly', { query: { week } }),
  monthly: (month?: string) => requestData<MonthlyReport>('/reports/monthly', { query: { month } }),
};

export const notifications = {
  list: (page = 1) => request<Page<Notification>>('/notifications', { query: { page } }),
  markRead: (id: number) => request<void>(`/notifications/${id}/read`, { method: 'PATCH' }),
  markAllRead: () => request<void>('/notifications/read', { method: 'POST' }),
  preferences: () => requestData<NotificationPreferences>('/notifications/preferences'),
  updatePreferences: (body: Partial<Omit<NotificationPreferences, 'vapid_public_key'>>) =>
    requestData<NotificationPreferences>('/notifications/preferences', { method: 'PUT', body }),
  subscribe: (subscription: PushSubscriptionJSON) =>
    request<void>('/notifications/subscriptions', { method: 'POST', body: subscription }),
  unsubscribe: (endpoint: string) =>
    request<void>('/notifications/subscriptions', { method: 'DELETE', body: { endpoint } }),
};
