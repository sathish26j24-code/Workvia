# Workvia

> **Workvia** is a modern, full-stack **Workspace, Workshop & Community Management Platform** built with **React + Vite**, **Node.js + Express**, **MySQL / SQLite**, and **Capacitor Android (APK)**.

---

## 1. App Overview

**Workvia** unifies project task tracking, workshop organizer coordination, workshop scheduling, community resource requests, and real-time analytics into a responsive light-theme interface (`#F8FAFC` background, `#FFFFFF` cards, `#2563EB` royal blue, `#DBEAFE` pale blue, `#1E293B` dark slate text).

- **Web Application:** `http://localhost:4000`
- **Android APK:** [`apk/workvia-debug.apk`](apk/workvia-debug.apk) (works both connected to the REST API and standalone offline via `localStore.js`)
- **Demo Credentials:** `demo@workvia.app` / `workvia123`

---

## 2. Workflows

```mermaid
flowchart LR
  U["End User (Web / Android APK)"] --> A["Auth & Session Guard (Login / Register / Reset)"]
  A -->|JWT Token| D["Dashboard & Collapsible Sidebar"]
  D --> O["Workshop Organizers"]
  D --> W["Workshops (Cards & Table)"]
  D --> C["Community Needs"]
  D --> R["Reports & Analytics"]
  O & W & C & R --> API["Express REST API + Zod Validation"]
  API --> DB[("MySQL / SQLite Database")]
  U -.->|Offline / Standalone APK| LS[("localStore.js Fallback")]
```

### A. Technical Workflow (Architecture & Build Pipeline)
1. **Frontend (`frontend/`)**:
   - Built with **React 19 + Vite** and `lucide-react` icons.
   - Modular reusable UI primitives (`Card`, `Button`, `Badge`, `Modal`, `ConfirmDialog`, `StatCard`, `Skeleton`, `EmptyState`, `ErrorBanner`) under `frontend/src/components/ui/`.
   - Authenticated REST client (`frontend/src/api/client.js`) with automatic session-expiration handling and an offline-first fallback (`frontend/src/api/localStore.js`) for standalone mobile execution.
2. **Backend (`backend/`)**:
   - Modular **Node.js + Express** REST API organized by feature (`auth`, `workspaces`, `projects`, `tasks`, `organizers`, `workshops`, `community`, `activities`).
   - Security: `bcryptjs` password hashing, stateful JWT sessions (`sessions` table with `jti` revocation), Zod request validation, rate limiting, and security headers.
   - Unified database adapter (`backend/src/db/database.js`) supporting **MySQL 8+** (`mysql2/promise`) and **SQLite** (`node:sqlite`).
3. **Mobile Packaging (`frontend/android/` & `apk/`)**:
   - Bundled via **Capacitor Android** and **Gradle** into `apk/workvia-debug.apk`.
4. **Commands**:
   ```bash
   npm run install:all   # Install backend & frontend dependencies
   npm test              # Run 14 integration & E2E tests
   npm run build         # Build production frontend bundle
   npm start             # Start Express API + serve frontend on port 4000
   ```

### B. Normal Workflow (Team & Organizer Operations)
1. **Sign In / Register**: Authenticate with email & password (or register with Full Name, Email, Phone, and Password strength meter).
2. **Dashboard Overview**: Review the 2-column **Summary Cards** (`Total Tasks`, `To Do`, `In Progress`, `Completion %`) and add tasks directly from the **Quick Task Organizer** form.
3. **Analytics & Activity Monitoring**: Inspect the interactive **Task Completion Donut Chart** and **Tasks by Priority Bar Chart**, and filter the **Recent Activity** feed by `User Actions`, `Organizers`, `Workshops`, or `Community`.
4. **Workshop Organizers**: Search, sort by column, filter by category/status, paginate, add/edit via two-column modal forms, and delete with confirmation dialogs and toast feedback.
5. **Workshops & Community Needs**: Switch between **Cards** and **Table** views for workshops, and track community needs (`Open`, `In Review`, `Fulfilled`) with priority indicators.

### C. End-User Workflow (Web & Mobile)
1. **Open Workvia** on desktop/mobile browser (`http://localhost:4000`) or install `apk/workvia-debug.apk` on Android.
2. **Log In** using `demo@workvia.app` / `workvia123`, create a new account, or use **Forgot password?** (6-digit email verification code).
3. **Navigate** using the collapsible desktop sidebar or the mobile slide-over drawer (`☰`).
4. **Manage Profile & Session** from the top-right profile dropdown to view account details and sign out securely.

---

## 3. Outcome

- **Complete Full-Stack Platform**: End-to-end integration across React frontend, Express REST APIs, and MySQL / SQLite relational persistence.
- **Cross-Platform Delivery**: Production web bundle (`frontend/dist`) and installable standalone Android APK (`apk/workvia-debug.apk`).
- **Verified Quality**: **14/14** automated integration and end-to-end tests passing (`backend/tests/api.test.js` and `backend/tests/e2e.test.js`), covering authentication, CRUD, search/sort/filter/pagination, reports, database persistence across restarts, and activity logs.
- **Consistent Light-Theme Design System**: Accessible, responsive UI across desktop, tablet, and mobile viewports with loading skeletons, empty states, error retry banners, confirmation dialogs, and toast notifications.
