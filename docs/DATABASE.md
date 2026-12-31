# Database Architecture

Workvia supports both **MySQL 8+** (`mysql2/promise`) and **SQLite** (`node:sqlite`) through `backend/src/db/database.js`.

## Tables
- `users` — Accounts, hashed passwords, roles, avatar colors, phone numbers
- `sessions` — Stateful JWT `token_id` (`jti`) revocation tracking
- `password_resets` — Expiring 6-digit email verification codes
- `workspaces` & `projects` — Workspace and project hierarchy
- `tasks` & `task_comments` — Kanban tasks and inline discussions
- `organizers` — Workshop organizer directory
- `workshops` — Scheduled and completed workshops
- `community_needs` — Community resource requests and fulfillment status
- `activity_logs` — Categorized audit & recent activity feed
