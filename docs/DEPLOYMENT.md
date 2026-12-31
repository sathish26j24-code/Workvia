# Deployment Guide

## 1. Environment Variables
Copy `backend/.env.example` to `backend/.env` and configure:
- `PORT=4000`
- `JWT_SECRET=<strong-random-secret>`
- `DB_CLIENT=mysql` (or `sqlite`)
- `MYSQL_HOST`, `MYSQL_PORT`, `MYSQL_USER`, `MYSQL_PASSWORD`, `MYSQL_DATABASE`

## 2. Build & Start
```bash
npm run install:all
npm run build
npm start
```
The Express server serves the built React app from `frontend/dist` and mounts all REST endpoints under `/api`.
