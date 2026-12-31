# Workvia

**Workvia** is a modular, full-stack workspace and project management platform built with **React + Vite**, **Node.js + Express**, and **SQLite**.

## Architecture

```
Workvia/
├── backend/
│   ├── src/
│   │   ├── config/          # Environment configuration
│   │   ├── db/              # SQLite schema, connection & idempotent seeder
│   │   ├── middleware/      # JWT auth, Zod validation & error handling
│   │   └── modules/         # Feature modules (auth, workspaces, projects, tasks)
│   └── tests/               # API integration tests
└── frontend/
    └── src/
        ├── api/             # Authenticated fetch client
        ├── components/      # Modular UI components (KanbanBoard, TaskModal, Sidebar, etc.)
        ├── context/         # AuthContext
        ├── pages/           # Dashboard view
        └── styles/          # Design system CSS
```

## Quick Start

```bash
# 1. Install dependencies
npm run install:all

# 2. Run backend API (http://localhost:4000)
npm run dev:backend

# 3. Run frontend dev server (http://localhost:5173)
npm run dev:frontend
```

### Demo Credentials
- **Email:** `demo@workvia.app`
- **Password:** `workvia123`

## Testing & Build

```bash
# Run backend API integration tests
npm test

# Build frontend for production
npm run build
```
