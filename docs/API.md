# Workvia REST API Reference

Base URL: `http://localhost:4000/api`

## Health
- `GET /health` — Service & database dialect status

## Authentication
- `POST /auth/register` — Register user (`name`, `email`, `phone`, `password`)
- `POST /auth/login` — Authenticate & issue JWT session
- `POST /auth/logout` — Revoke current JWT session
- `POST /auth/forgot-password` — Generate 6-digit verification code
- `POST /auth/verify-reset-code` — Verify 6-digit code
- `POST /auth/reset-password` — Update password
- `GET /auth/me` — Current user profile
- `GET /auth/users` — List team members

## Resources (Bearer Token Required)
- `GET/POST /workspaces`
- `GET/POST/PATCH/DELETE /projects`
- `GET/POST/PATCH/DELETE /tasks` & `POST /tasks/:id/comments`
- `GET/POST/PATCH/DELETE /organizers` (supports `search`, `category`, `status`, `sortBy`, `sortOrder`, `page`, `limit`)
- `GET/POST/PATCH/DELETE /workshops` (supports `search`, `category`, `status`, `sortBy`, `sortOrder`, `page`, `limit`)
- `GET/POST/PATCH/DELETE /community-needs` (supports `search`, `category`, `status`, `priority`, `sortBy`, `sortOrder`, `page`, `limit`)
- `GET /activities` — Categorized activity logs
