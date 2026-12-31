# Security Policy

## Authentication & Sessions
- Passwords are hashed with `bcryptjs`.
- JWT tokens include a unique `jti` persisted in the `sessions` table and checked on every protected request.
- `POST /api/auth/logout` revokes the active session server-side.
- Auth endpoints are protected by rate limiting (`backend/src/middleware/rateLimit.js`) and Zod input validation.

## Reporting Issues
Please report security issues privately to the repository maintainers.
