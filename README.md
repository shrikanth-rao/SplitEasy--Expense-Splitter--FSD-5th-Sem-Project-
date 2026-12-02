# SplitEase — Modular MERN Group Expense Splitter

SplitEase is a full-stack web application built with the **MERN stack (MongoDB, Express.js, React, Node.js)** that streamlines shared expense management and group debt settlement. Engineered with a domain-driven modular architecture, RESTful APIs, and stateless JWT authentication, it integrates an optimized **Greedy Debt-Simplification Engine** to minimize the total number of peer-to-peer transactions required to clear group balances.

---

## Table of Contents
- [Key Features](#key-features)
- [Tech Stack](#tech-stack)
- [System Architecture & Folder Structure](#system-architecture--folder-structure)
- [Optimization Deep Dive: Debt-Simplification Engine](#optimization-deep-dive-debt-simplification-engine)
- [Database Schema Design](#database-schema-design)
- [REST API Reference](#rest-api-reference)
- [Local Setup & Installation](#local-setup--installation)
- [Future Enhancements](#future-enhancements)

---

## Key Features

- **Stateless JWT Authentication & Route Guards:** Secure registration and login using `bcryptjs` password hashing, signed JSON Web Tokens, Express authorization middleware, and Axios request/response interceptors.
- **Modular Domain-Driven Architecture:** Backend and frontend codebases are decoupled into self-contained feature modules (`auth`, `groups`, `expenses`) for clean separation of concerns.
- **Group & Member Management:** Create shared expense groups, invite registered users via email lookup, and enforce membership access control on group endpoints.
- **Equal-Split Expense Logging:** Log bills with customizable payer selection and interactive participant toggle pills, backed by indexed MongoDB foreign-key queries.
- **Optimized Debt-Simplification Engine:** Reduces complex circular debts into at most $N - 1$ minimum transactions using an $O(E \cdot K + N \log N)$ net-balance greedy matching algorithm.
- **Responsive Frosted-Glass UI:** Real-time KPI summary cards (**Total Group Spend**, **Your Total Share**, **Your Net Standing**), tabular numeric alignment, and responsive card grids.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, Vite, React Router DOM v7, Axios, Custom CSS Variables & Glassmorphism UI |
| **Backend** | Node.js (ES Modules), Express.js v5, Mongoose ODM v9 |
| **Database** | MongoDB (Local Instance / MongoDB Atlas) with indexed `groupId` lookups |
| **Authentication & Security** | JSON Web Tokens (`jsonwebtoken`), `bcryptjs`, CORS, Centralized Error Handler |

---

## System Architecture & Folder Structure

```text
FSD Project/
├── backend/
│   ├── .env                          # Environment variables (PORT, MONGO_URI, JWT_SECRET)
│   ├── package.json                  # ES Module backend dependencies & scripts
│   └── src/
│       ├── config/
│       │   └── db.js                 # MongoDB connection handler
│       ├── middleware/
│       │   ├── auth.middleware.js    # Bearer JWT verification & req.user injection
│       │   └── error.middleware.js   # Centralized JSON error response middleware
│       ├── modules/
│       │   ├── auth/
│       │   │   ├── user.model.js     # User Mongoose schema
│       │   │   ├── auth.controller.js# Register, Login, Get Current User
│       │   │   └── auth.routes.js    # /api/auth endpoints
│       │   ├── groups/
│       │   │   ├── group.model.js    # Group Mongoose schema
│       │   │   ├── group.controller.js# Group CRUD & email-based member invites
│       │   │   └── group.routes.js   # /api/groups endpoints
│       │   └── expenses/
│       │       ├── expense.model.js  # Indexed Expense Mongoose schema
│       │       ├── settle.service.js # Greedy debt-simplification algorithm
│       │       ├── expense.controller.js # Expense logging, deletion & settlements
│       │       └── expense.routes.js # /api/groups/:id/expenses & settlements
│       └── server.js                 # Express app setup, CORS & route mounting
├── frontend/
│   ├── public/
│   │   └── bg-piggy.avif             # Full-viewport background asset
│   ├── package.json                  # React + Vite dependencies
│   └── src/
│       ├── api/
│       │   └── axiosClient.js        # Axios instance with JWT & 401 interceptors
│       ├── context/
│       │   └── AuthContext.jsx       # Global user session & auth actions
│       ├── features/
│       │   ├── auth/
│       │   │   ├── LoginPage.jsx
│       │   │   └── RegisterPage.jsx
│       │   ├── groups/
│       │   │   └── GroupsDashboard.jsx
│       │   └── expenses/
│       │       └── GroupDetailPage.jsx
│       ├── App.jsx                   # Client-side routing & ProtectedRoute wrapper
│       ├── index.css                 # Global CSS tokens & responsive layout rules
│       └── main.jsx                  # React DOM root mount
├── .gitignore
└── README.md


```
Local Setup & Installation
1. Clone the Repository
Bash
git clone [https://github.com/](https://github.com/)<your-username>/<your-repo-name>.git
cd "FSD Project"
2. Configure & Start Backend
Bash
cd backend
npm install
Create backend/.env:

Code snippet
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/expense-splitter
JWT_SECRET=replace_with_a_strong_secret_key
Run the backend server:

Bash
npm run dev
3. Configure & Start Frontend
Open a separate terminal:

Bash
cd frontend
npm install
npm run dev
Visit http://localhost:5173 in your browser.```
