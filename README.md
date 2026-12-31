# Workvia

**Workvia** is a modular, full-stack workspace, workshop, and community management platform built with **React + Vite**, **Node.js + Express**, and **MySQL / SQLite**.

## Features
- **Authentication & Sessions**: Registration (with phone & password strength meter), Login, Forgot Password (6-digit email verification), stateful JWT session revocation, and `ProtectedRoute`.
- **Dashboard & Analytics**: Welcome banner, 2-column summary cards, Quick Task Organizer form, interactive Donut & Bar charts with tooltips, and categorized Recent Activity feed.
- **Management Modules**: Workshop Organizers directory (search, sort, filter, pagination), Workshops (Cards & Table views), Community Needs tracker, Reports, and Settings.
- **Responsive Light-Theme UI**: Pure white cards (`#FFFFFF`), very light grey canvas (`#F8FAFC`), royal blue primary (`#2563EB`), pale blue accents (`#DBEAFE`), dark slate text (`#1E293B`), and `lucide-react` icons.

## Quick Start

```bash
# 1. Install dependencies
npm run install:all

# 2. Build frontend & start server (http://localhost:4000)
npm run build
npm start
```

### MySQL Configuration
Copy `backend/.env.example` to `backend/.env` and set `DB_CLIENT=mysql` with your MySQL credentials. When `DB_CLIENT=sqlite` (default without `.env`), Workvia runs with zero external setup.

### Demo Credentials
- **Email:** `demo@workvia.app`
- **Password:** `workvia123`

## Testing & Docs
- Run all 14 integration & E2E tests: `npm test`
- See [API Reference](docs/API.md), [Database Architecture](docs/DATABASE.md), and [Deployment Guide](docs/DEPLOYMENT.md).
