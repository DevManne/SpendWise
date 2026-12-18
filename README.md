# SpendWise: Personal Expense Tracker

A MERN application for tracking income, expenses and monthly budgets.

## Problem and objectives
It is hard to see where money goes without one record of income and spending. SpendWise aims to record transactions, compare spending with budgets and show trends, with each user's data kept private.

## Features
- Register, log in, log out, profile and password change
- Transaction create, edit and delete, with search, filters, sorting and pagination
- Overall and category budgets with warnings at 80% and above 100%
- Dashboard and analytics charts calculated from stored data
- Light and dark mode; desktop, tablet and mobile layouts

## Technologies
React, Vite, Tailwind CSS, React Router, Axios, Recharts, Lucide; Node.js, Express, JWT, bcryptjs, express-validator; MongoDB with Mongoose; Vitest, Supertest, React Testing Library.

## Architecture
```mermaid
flowchart LR
  UI[React pages] --> AX[Axios] --> R[Express routes] --> V[Auth and validation] --> C[Controllers] --> M[Mongoose models] --> DB[(MongoDB)]
```

## Database
```mermaid
erDiagram
  USER ||--o{ TRANSACTION : owns
  USER ||--o{ BUDGET : owns
  USER { string name
    string email
    string password
    int tokenVersion }
  TRANSACTION { objectId userId
    string title
    int amount
    string type
    string category
    string paymentMethod
    date date
    string description }
  BUDGET { objectId userId
    string category
    int amount
    int month
    int year }
```
Amounts are stored as integer paise. Email is unique; one budget per user, category and month. All documents have timestamps.

## API
See [docs/API.md](docs/API.md).

## Run locally
Needs Node.js 22 and a MongoDB database (local or Atlas).
1. `cd server && cp .env.example .env`, then edit the values below.
2. `npm install && npm run dev`
3. In a second terminal: `cd client && npm install && npm run dev`
4. Open http://localhost:5173

| Variable | Meaning |
|---|---|
| PORT | API port, default 5000 (the Vite proxy expects 5000) |
| MONGODB_URI | Database connection string |
| JWT_SECRET | Long random string |
| CLIENT_ORIGIN | Frontend URL allowed by CORS |

## Testing
Run `npm test` in `server` and in `client`. On 17 December 2026: 26 server tests and 5 client tests passed. A headless Firefox run also completed the main workflows against a temporary local database.

## Screenshots
Taken with test data.

![Dashboard](docs/screenshots/dashboard.png)
![Budgets](docs/screenshots/budgets.png)
![Analytics](docs/screenshots/analytics.png)
![Dark mode](docs/screenshots/dark.png)
![Mobile](docs/screenshots/mobile.png)

## Known limitations
- Not yet deployed.
- INR only; categories are fixed.
- Transaction history on Analytics shows at most 100 entries.
- Rate limits are held in memory and reset on restart.
- Registration reveals whether an email is already registered.
- No password reset by email.

## AI assistance
The initial code, tests and documentation were written with help from Claude (Anthropic). Code0 work is recorded separately in [docs/CODE0_LOG.md](docs/CODE0_LOG.md).

## Code0 experience and activities
To be completed from the log after the five activities are done.

## Future improvements
Recurring transactions, custom categories, CSV export and password reset.
