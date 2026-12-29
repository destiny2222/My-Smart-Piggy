# Smart Piggy 2.0 API

**Base URL:** `http://localhost:8000/api`

- Send `Authorization: Bearer {token}` on everything except register and login.
- A login ends after 1 hour without a request, on the first-version endpoints too. Every request starts the hour again. After that the answer is `401`: delete the stored token and send the user to sign in.
- Amounts are whole kobo: `50000` is ₦500. Days are `YYYY-MM-DD` in Africa/Lagos.
- Results are in `data`. Errors have a `message`; validation errors (422) also have `errors`.
- `409` means a business rule said no, for example "You already have an active savings plan". The message can be shown to the user.
- `403` with `code: "email_unverified"`, `"username_required"` or `"consent_required"` means the account must finish sign-up first.
- `429` means too many attempts.

## Account

| Method and path | Body | Notes |
| --- | --- | --- |
| POST `/auth/register` | `name`, `email`, `username`, `planned_amount_kobo` (min 50000), `password`, `password_confirmation`, `consent: true`, optional `referral_code` | Emails a 6-digit code and returns a token. `referral_code` is the `ref` value in an invitation link. |
| POST `/auth/login` | `login` (username or email), `password` | Returns a token and `email_verified` |
| POST `/auth/email/verify` | `code` | The code lasts 15 minutes. Someone who joined by invitation then gets a partner request from the inviter. |
| POST `/auth/email/resend` | | |
| PATCH `/auth/profile` | any of `username`, `planned_amount_kobo`, `consent: true` | Accounts from the first version choose their username and give consent here. A username can be chosen once; changing it later returns 422. |
| POST `/auth/logout` | | |

Usernames are 3 to 20 letters, numbers or underscores. Case and a leading `@` are ignored.

## Saving

| Method and path | Body or query | Notes |
| --- | --- | --- |
| GET `/dashboard` | | Balance (see [Balance](#balance)), pending amount, active plan, withdrawable plans, streak, this month's level, invitation link, and the bank account to pay into (`bank_account`, set by an admin; its fields are `null` until then) |
| GET `/plans` | | `status` is `active`, `unlocked` or `withdrawn` |
| POST `/plans` | `plan_months`: 3, 6 or 12 | 409 if a plan is active |
| POST `/deposits` | multipart: `amount_kobo`, `transfer_date`, `bank_reference`, `receipt` (JPG, PNG, WebP or PDF, max 5 MB) | Starts as `pending`. The transfer date must fall inside a plan. After a rejection the same customer can send the same `bank_reference` again with corrected details. |
| GET `/savings/history` | `page` | |
| GET `/withdrawals` | | |
| POST `/withdrawals` | `plan_id`, `bank_name`, `account_number` (10 digits), `account_name`, `password` | Always the plan's full amount, on or after its unlock date. Ask for the customer's password again each time. |

### Balance

`/dashboard` returns two amounts in kobo:

| Field | Meaning |
| --- | --- |
| `balance_kobo` | Everything held for the customer: approved deposits less paid withdrawals and any admin deductions, plus `recorded_payments_kobo` |
| `recorded_payments_kobo` | Money an admin added by hand (including everything paid before 2.0) less what the admin paid back or deducted |

An admin can deduct from the whole balance, for a correction or fee. It comes out of `recorded_payments_kobo` first, then savings plans (oldest first), so a plan's total can be less than its deposits. A plan with a pending withdrawal is not touched. The customer gets a `balance_deducted` notification with the reason (`deduction_cancelled` if reversed), and the deduction appears in [payment history](#5-get-payment-history).

Money in `recorded_payments_kobo` belongs to no savings plan. It does not count towards plans, streaks, levels or reports, and cannot be requested through `/withdrawals`; an admin pays it back and records a payout. `/savings/history` does not list it: use [payment history](#5-get-payment-history).

## Streaks, partners and reports

| Method and path | Body or query | Notes |
| --- | --- | --- |
| GET `/streaks/me` | `month=YYYY-MM` | Counts plus a calendar: `days_in_month` and `saved_dates` |
| POST `/streaks/reset` | `confirm: true` | Clears streak, calendar and level. Never money. |
| GET `/connections` | | Partners: username, shared streak, saved days |
| GET `/connections/suggestions` | `search` | |
| GET `/connections/requests` | | `incoming` and `outgoing` |
| POST `/connections/requests` | `username` | |
| PATCH `/connections/requests/{id}` | `status`: `accepted`, `declined` or `blocked` | `blocked` also ends an existing partnership |
| GET `/reports/weekly` | `week=YYYY-MM-DD` (any day in the week) | Monday to Sunday; the last completed week by default |
| GET `/champ/weekly` | `week` | `champions` is a list because ties are shared |
| GET `/reports/monthly` | `month=YYYY-MM` | Total and level; this month by default |

## Notifications

| Method and path | Body | Notes |
| --- | --- | --- |
| GET `/notifications` | `page` | The inbox. `title` is only set on messages from an admin, whose `type` is `announcement`, `saving_tip`, `service_notice` or `offer` |
| PATCH `/notifications/{id}/read` | | |
| POST `/notifications/read` | | Marks everything read |
| GET `/notifications/preferences` | | Includes `vapid_public_key` |
| PUT `/notifications/preferences` | `reminder_times` (up to 3, `HH:MM`), `push_enabled`, `email_enabled` | |
| POST `/notifications/subscriptions` | `PushSubscription.toJSON()` from the browser | |
| DELETE `/notifications/subscriptions` | `endpoint` | |

Push messages need a service worker on the frontend. The payload is JSON:

```javascript
self.addEventListener('push', (event) => {
  const { title, body, type, notification_id } = event.data.json();
  event.waitUntil(self.registration.showNotification(title, { body, data: { type, notification_id } }));
});
```

## Admin

These use the admin website's session, not an API token, and are outside `/api`. Add `Accept: application/json` for JSON.

| Method and path | Body |
| --- | --- |
| GET `/admin/deposits?status=pending` | |
| PATCH `/admin/deposits/{id}` | `status`: `approved`, or `rejected` with `rejection_reason` |

These change balances by hand. They are form posts from the admin website: they need a CSRF token and answer with a redirect, not JSON.

| Method and path | Body | Notes |
| --- | --- | --- |
| POST `/admin/transactions` | `user_id`, `amount` (naira, up to 2 decimals), `paid_date` (not in the future), optional `description`, `form_token` (UUID) | Adds money to the balance. Sending the same `form_token` again adds nothing. |
| POST `/admin/transactions/payouts` | Same fields | Records money already sent back. Cannot be more than the customer's `recorded_payments_kobo`. |
| POST `/admin/transactions/deductions` | Same fields, but `description` is required | Takes money off the balance without sending it anywhere. |
| PATCH `/admin/transactions/{id}/cancel` | | Reverses a payment, payout or deduction. It stays on record as `cancelled`. A payment that has since been paid out or deducted cannot be cancelled until that entry is. A deduction cannot be cancelled once a plan it came from has a pending or paid withdrawal. |

---

# First version endpoints

Still available for existing clients. `payment-history` and `analytics` cover only the money an admin records by hand (including everything paid before 2.0): deposits and withdrawals made through 2.0 do not appear in them.

Unlike the 2.0 endpoints, amounts here are in **naira**, sent as strings such as `"1000.00"`.

**Base URL:** `http://localhost:8000/api`

---

## Public Endpoints (No Authentication Required)

### 1. User Login
- **Method:** `POST`
- **Endpoint:** `/api/login`
- **Content-Type:** `application/json`
- **Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```
- **Success Response (200):**
```json
{
  "message": "Login successful.",
  "user": {
    "id": "uuid",
  "name": "John Doe",
  "email": "user@example.com",
  "phone": "1234567890",
  },
  "access_token": "1|xxxxxxxxxxxxxxxxxxx",
  "token_type": "Bearer"
}
```
- **Error Response (422):**
```json
{
  "message": "The provided credentials are incorrect.",
  "errors": {
    "email": ["The provided credentials are incorrect."]
  }
}
```

---

### 2. User Registration
- **Method:** `POST`
- **Endpoint:** `/api/register`
- **Content-Type:** `multipart/form-data`
- **Request Body:**
```json
{
  "name": "John Doe",
  "email": "user@example.com",
  "phone": "1234567890",
  "password": "password123",
  "password_confirmation": "password123",
  "profile_picture": "(file, optional - jpeg, png, jpg, gif - max 2MB)"
}
```
- **Success Response (201):**
```json
{
  "message": "Registration successful"
}
```
- **Error Response (500):**
```json
{
  "message": "Registration failed"
}
```

---

## Protected Endpoints (Authentication Required)

**All protected endpoints require the following header:**
```
Authorization: Bearer {your_access_token}
```

### 3. Get Current User
- **Method:** `GET`
- **Endpoint:** `/api/user`
- **Headers:** `Authorization: Bearer {token}`
- **Success Response (200):**
```json
{
  "id": "uuid",
  "name": "John Doe",
  "email": "user@example.com",
  "phone": "1234567890",
  "profile_picture": "avatar.jpg",
  "created_at": "2025-01-01T00:00:00.000000Z",
  "updated_at": "2025-01-01T00:00:00.000000Z"
}
```

---

### 4. Get User Details
- **Method:** `GET`
- **Endpoint:** `/api/user/details`
- **Headers:** `Authorization: Bearer {token}`
- **Success Response (200):**
```json
{
  "status": "success",
  "data": {
    "id": "uuid",
    "name": "John Doe",
    "email": "user@example.com",
    "phone": "1234567890",
    "profile_picture": "avatar.jpg",
    "created_at": "2025-01-01T00:00:00.000000Z",
    "updated_at": "2025-01-01T00:00:00.000000Z"
  }
}
```

---

### 5. Get Payment History
- **Method:** `GET`
- **Endpoint:** `/api/user/payment-history`
- **Headers:** `Authorization: Bearer {token}`
- **Success Response (200):** oldest entry first
```json
{
  "status": "success",
  "data": [
    {
      "id": 1,
      "amount_paid": "1000.00",
      "paid_date": "2026-01-05T00:00:00.000000Z",
      "description": null,
      "type": "Deposit",
      "status": "paid",
      "created_at": "2026-01-05T17:20:26.000000Z",
      "updated_at": "2026-01-05T17:20:26.000000Z"
    }
  ]
}
```
- `type` is `Deposit` (money received), `Payout` (money paid back to the customer) or `Deduction` (money taken off the balance, with the reason in `description`). `amount_paid` is positive for all three, so **check `type`** before showing or adding up entries.
- Cancelled entries are left out.
- **Error Response (500):**
```json
{
  "status": "error",
  "message": "Failed to retrieve payment history."
}
```

---

### 6. Get User Analytics
- **Method:** `GET`
- **Endpoint:** `/api/user/analytics`
- **Headers:** `Authorization: Bearer {token}`
- **Success Response (200):**
```json
{
  "status": "success",
  "data": {
    "total_payments": 5,
    "total_amount_paid": "5000.00"
  }
}
```
Both figures count money received only. Payouts and deductions are not subtracted and cancelled entries are left out.

---

### 7. Edit User Profile
- **Method:** `PUT`
- **Endpoint:** `/api/user/edit-profile`
- **Headers:** `Authorization: Bearer {token}`
- **Content-Type:** `multipart/form-data` or `application/json`
- **Request Body:**
```json
{
  "name": "Updated Name",
  "phone": "0987654321",
  "profile_picture": "(file, optional - jpeg, png, jpg, gif - max 2MB)"
}
```
The email cannot be changed after sign-up. Leave it out, or send the current one; a different address returns 422. The username is ignored here.
- **Success Response (200):**
```json
{
  "status": "success",
  "data": {
    "id": "uuid",
    "name": "Updated Name",
    "email": "user@example.com",
    "phone": "0987654321",
    "profile_picture": "12345678.jpg",
    "created_at": "2025-01-01T00:00:00.000000Z",
    "updated_at": "2025-01-23T00:00:00.000000Z"
  }
}
```

---

### 8. Change Password
- **Method:** `PUT`
- **Endpoint:** `/api/user/change-password`
- **Headers:** `Authorization: Bearer {token}`
- **Content-Type:** `application/json`
- **Request Body:**
```json
{
  "current_password": "oldpassword123",
  "new_password": "newpassword123",
  "new_password_confirmation": "newpassword123"
}
```
- **Success Response (200):**
```json
{
  "status": "success",
  "message": "Password changed successfully."
}
```
- **Error Response (400):**
```json
{
  "status": "error",
  "message": "Current password is incorrect."
}
```

---

## Error Responses

### Unauthenticated (401)
```json
{
  "message": "Unauthenticated."
}
```

### Validation Error (422)
```json
{
  "message": "The given data was invalid.",
  "errors": {
    "field_name": ["Error message"]
  }
}
```

### Server Error (500)
```json
{
  "status": "error",
  "message": "Error description"
}
```

---

## Notes

1. **Authentication:** Use Laravel Sanctum for API authentication
2. **Token Usage:** Include the access token in the Authorization header as `Bearer {token}`
3. **File Uploads:** Use `multipart/form-data` when uploading files
4. **CSRF Protection:** API routes have CSRF protection disabled
5. **Base URL:** Replace `localhost:8000` with your actual domain in production

---

## Example Usage (JavaScript/Fetch)

### Login Example
```javascript
const login = async (email, password) => {
  const response = await fetch('http://localhost:8000/api/login', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json'
    },
    body: JSON.stringify({ email, password })
  });
  
  const data = await response.json();
  
  if (response.ok) {
    // Store the token
    localStorage.setItem('token', data.access_token);
    return data;
  }
  throw new Error(data.message);
};
```

### Protected Request Example
```javascript
const getUserDetails = async () => {
  const token = localStorage.getItem('token');
  
  const response = await fetch('http://localhost:8000/api/user/details', {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Accept': 'application/json'
    }
  });
  
  const data = await response.json();
  return data;
};
```
