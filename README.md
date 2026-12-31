# Workvia

**Workvia** is a modular, full-stack workspace, workshop, and community management platform built with **React + Vite**, **Node.js + Express**, **MySQL / SQLite**, and **Capacitor Android (APK)**.

---

## 1. Technical Workflow (Developers & DevOps)

### Architecture Overview
```
Workvia/
├── backend/                  # Node.js + Express REST API
│   ├── src/
│   │   ├── config/           # Environment & DB config (MySQL / SQLite)
│   │   ├── db/               # Schemas (schema.mysql.sql, schema.sql), adapter & seeder
│   │   ├── middleware/       # JWT session auth, Zod validation, rate limiter, error handler
│   │   ├── modules/          # auth, workspaces, projects, tasks, organizers, workshops, community, activities
│   │   └── utils/            # Whitelisted query parser (search, sort, filter, pagination)
│   └── tests/                # Integration & E2E tests (14 tests)
├── frontend/                 # React 19 + Vite SPA + Capacitor Android
│   ├── android/              # Generated Android Gradle project
│   ├── public/               # App logo & static assets
│   └── src/
│       ├── api/              # Authenticated REST client (Web & Capacitor)
│       ├── components/       # Modular pages & reusable UI primitives (ui/)
│       ├── context/          # AuthContext (session expiry) & ToastContext
│       ├── pages/            # Dashboard shell
│       └── styles/           # Light-theme design system tokens
└── apk/                      # Built release/debug Android APK output
```

### Technical Setup & Build Pipeline
1. **Install dependencies**:
   ```bash
   npm run install:all
   ```
2. **Configure Database** (optional — defaults to zero-config SQLite if `backend/.env` is omitted):
   Copy `backend/.env.example` to `backend/.env` and set `DB_CLIENT=mysql` with `MYSQL_HOST`, `MYSQL_PORT`, `MYSQL_USER`, `MYSQL_PASSWORD`, and `MYSQL_DATABASE`.
3. **Run Integration & E2E Tests**:
   ```bash
   npm test
   ```
4. **Build Production Web Bundle**:
   ```bash
   npm run build
   ```
5. **Build Android APK (Capacitor + Gradle)**:
   ```bash
   cd frontend
   npx cap sync android
   cd android
   .\gradlew.bat assembleDebug
   ```
   The generated APK is copied to `apk/workvia-debug.apk`.
6. **Start Production Server**:
   ```bash
   npm start
   ```

---

## 2. Normal Workflow (Team & Organizers)

Day-to-day operational flow inside Workvia:

1. **Authenticate**: Sign in (or register with Full Name, Email, Phone, and Password) to establish a stateful JWT session.
2. **Review Organizer Overview**: Check the **2-column Summary Cards** (`Total Tasks`, `To Do`, `In Progress`, `Completion %`) and use the **Quick Task Organizer** form to log immediate tasks.
3. **Monitor Analytics & Activity**: Inspect the **Task Completion Donut Chart** and **Tasks by Priority Bar Chart**, and filter the **Recent Activity** feed by `User Actions`, `Organizers`, `Workshops`, or `Community`.
4. **Manage Workshop Organizers**: Search, sort, filter by category/status, paginate, add, edit, activate/deactivate, or remove organizers via modal dialogs and confirmation prompts.
5. **Schedule & Track Workshops**: Switch between **Cards** and **Table** views on the Workshops page to create, update, or complete workshops.
6. **Track Community Needs**: Log equipment, mentorship, venue, funding, or accessibility requests with priority indicators and mark them `Open`, `In Review`, or `Fulfilled`.

---

## 3. End User Guide

### Web & Mobile Access
- **Web App**: Open `http://localhost:4000` in any desktop, tablet, or mobile browser.
- **Android App**: Install `apk/workvia-debug.apk` on your Android device or emulator (ensure the Workvia backend is reachable; on Android Emulator, `10.0.2.2:4000` maps automatically to `localhost:4000`).

### Demo Credentials
- **Email:** `demo@workvia.app`
- **Password:** `workvia123`

### Quick Actions for End Users
- **Forgot Password**: Click **Forgot password?** on the login screen → enter your email → enter the 6-digit verification code → set a new password.
- **Mobile Navigation**: Tap the **Menu** (`☰`) button in the top-left corner on mobile screens to open the slide-over navigation drawer.
- **Profile & Sign Out**: Click your avatar pill in the top-right header to view your account details and securely sign out (revoking your active session).
