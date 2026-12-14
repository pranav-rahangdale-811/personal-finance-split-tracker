# LEDGER — Personal Finance & Split Expense Tracker (Frontend)

A full-stack personal finance and split-expense web application built with a **Node.js, Express, and MongoDB** REST API backend and a **Vanilla JavaScript, HTML5, CSS3, and Chart.js** frontend. Designed with a two-repository architecture (`finance-backend` and `finance-split-tracker`) to keep client presentation and server/database concerns cleanly separated.

## Key Features
- **Landing Page & Auth Modal (`landing.html`, `landing.js`):** Serves as the entry point with a project overview and modal-based user registration and JWT login (`POST /api/auth/register`, `POST /api/auth/login`), storing the auth token in `localStorage` and redirecting authenticated users to `index.html`.
- **Protected Dashboard & Session Flow (`index.html`, `app.js`):** Enforces token checks, attaches `Authorization: Bearer <token>` headers to API calls, handles `401 Unauthorized` responses by clearing the token and redirecting to `landing.html`, and provides a `LOGOUT` action.
- **Income, Expense & Split Share Calculation:** Tracks income and expense transactions, calculates per-person split shares (`amount / splitCount`), and updates live summary metrics (**Total Income**, **Total Expense**, **Net Balance**).
- **Interactive Data Visualization:** Renders a real-time **Income vs. Expense** doughnut chart with **Chart.js** that stays in sync with transaction changes and split calculations.
- **Search, Type & Category Filtering:** Filter transactions live by title search, type (`All`, `Income`, `Expense`, `Split`), and category (`General`, `Food`, `Travel`, `Bills`, `Salary`).
- **Full CRUD Modal:** Add new transactions (`POST`), edit existing entries (`PUT`), and delete transactions (`DELETE`) with immediate UI and chart updates.

## Tech Stack
- **Frontend:** HTML5, CSS3, Vanilla JavaScript (ES6+)
- **Visualization:** Chart.js
- **Backend Integration:** REST API (`Node.js`, `Express`, `MongoDB` / `Mongoose`, `JWT`)

## Architecture & Workflow
1. User visits `landing.html` and opens the **Login / Signup** modal.
2. On successful login, the JWT is saved in `localStorage` and the browser redirects to `index.html`.
3. `app.js` fetches the logged-in user's transactions from `GET /api/transactions` using `Authorization: Bearer <token>`.
4. Create, update, and delete actions sync with the backend API and refresh summary cards, filters, and the Chart.js view.
5. Clicking **Logout** removes the token from `localStorage` and returns to `landing.html`.

## Local Setup
1. Clone the frontend repository:
   ```bash
   git clone [https://github.com/pranav-rahangdale-811/finance-split-tracker.git](https://github.com/pranav-rahangdale-811/finance-split-tracker.git)
   cd finance-split-tracker