# LEDGER — Personal Finance & Split Expense Tracker (Frontend)

A full-stack personal finance and split-expense web application built with a **Node.js, Express, and MongoDB** REST API backend and a **Vanilla JavaScript, HTML5, CSS3, and Chart.js** frontend. Designed with a two-repository architecture (`finance-backend` and `finance-split-tracker`) to keep client presentation and server/database concerns cleanly separated.

## Key Features
- **Landing Page & Auth Modal (`landing.html`, `landing.js`):** Serves as the default entry point (`http://localhost:3000/`) with a project overview and modal-based user registration and JWT login (`POST /api/auth/register`, `POST /api/auth/login`), storing the auth token in `localStorage` and redirecting authenticated users to `index.html`.
- **Protected Dashboard & Session Flow (`index.html`, `app.js`):** Enforces token checks, attaches `Authorization: Bearer <token>` headers to API calls, handles `401 Unauthorized` responses by clearing the token and redirecting to `landing.html`, and provides a `LOGOUT` action.
- **Income, Expense & Split Share Calculation:** Tracks income and expense transactions, calculates per-person split shares (`amount / splitCount`), and updates live summary metrics (**Total Income**, **Total Expense**, **Net Balance**).
- **Interactive Data Visualization:** Renders a real-time **Income vs. Expense** doughnut chart with **Chart.js** that stays in sync with transaction changes and split calculations.
- **Search, Type & Category Filtering:** Filter transactions live by title search, type (`All`, `Income`, `Expense`, `Split`), and category (`General`, `Food`, `Travel`, `Bills`, `Salary`).
- **Full CRUD Modal:** Add new transactions (`POST`), edit existing entries (`PUT`), and delete transactions (`DELETE`) with immediate UI and chart updates.
- **Same-Origin & Configurable API Base:** Uses `window.APP_CONFIG?.API_BASE || ""` across `landing.js`, `auth.js`, and `app.js` so it works out of the box when served by Express on the same origin, while still supporting separate frontend/backend hosting via config override.

## Tech Stack
- **Frontend:** HTML5, CSS3, Vanilla JavaScript (ES6+)
- **Visualization:** Chart.js
- **Backend Integration:** REST API (`Node.js`, `Express`, `MongoDB` / `Mongoose`, `JWT`)

## Architecture & Workflow
1. Express (`finance-backend/server.js`) serves the static frontend files from the sibling `finance-split-tracker` folder on `http://localhost:3000` (with `/api/*` routes mounted first).
2. User visits `http://localhost:3000` (`landing.html`) and opens the **Login / Signup** modal.
3. On successful login, the JWT is saved in `localStorage` and the browser redirects to `index.html`.
4. `app.js` fetches the logged-in user's transactions from `GET /api/transactions` using `Authorization: Bearer <token>`.
5. Create, update, and delete actions sync with the backend API and refresh summary cards, filters, and the Chart.js view.
6. Clicking **Logout** removes the token from `localStorage` and returns to `landing.html`.

## Local Setup (Unified Single-Server Mode)
1. Place both repositories as sibling folders inside a workspace directory (e.g., `expense-tracker-dev/`):
   ```bash
   mkdir expense-tracker-dev && cd expense-tracker-dev
   git clone [https://github.com/pranav-rahangdale-811/finance-backend.git](https://github.com/pranav-rahangdale-811/finance-backend.git)
   git clone [https://github.com/pranav-rahangdale-811/finance-split-tracker.git](https://github.com/pranav-rahangdale-811/finance-split-tracker.git)