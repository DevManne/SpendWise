# API

JSON in and out. The session is an httpOnly cookie named `token`. Amounts are in rupees.

| Method | Path | Body or query |
|---|---|---|
| POST | /api/auth/register | name, email, password (8 to 72) |
| POST | /api/auth/login | email, password |
| POST | /api/auth/logout | none |
| GET | /api/auth/me | none |
| PUT | /api/auth/profile | name, email |
| PUT | /api/auth/change-password | currentPassword, newPassword |
| POST | /api/transactions | title, amount, type, category, paymentMethod, date (YYYY-MM-DD), description? |
| GET | /api/transactions | search, category, type, from, to, sort (date, -date, amount, -amount), page, limit |
| GET, DELETE | /api/transactions/:id | none |
| PUT | /api/transactions/:id | same as create |

Errors: `{ "success": false, "message": "..." }`; validation errors (400) add `errors: [{ field, message }]`.
Other statuses: 401 not logged in, 404 missing or not yours, 409 duplicate, 429 too many attempts.

## Budgets and analytics

| Method | Path | Body or query |
|---|---|---|
| POST | /api/budgets | category (or Overall), amount, month, year |
| GET | /api/budgets | month, year |
| PUT | /api/budgets/:id | same as create |
| DELETE | /api/budgets/:id | none |
| GET | /api/analytics/dashboard | month, year |
| GET | /api/analytics/monthly | month, year, months (1 to 24) |
| GET | /api/analytics/categories | type, from, to |

Budget status: `warning` from 80% used, `exceeded` above 100%.
