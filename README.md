# Sawari

Rickshaw ride-hailing prototype with passenger + driver mobile app, backend API server, admin dashboard, and shared contracts.

## Structure

- `mobile/` — React Native app with passenger and driver modules in one codebase
- `backend/` — Node.js + Express API server with Prisma and PostgreSQL
- `admin/` — React admin dashboard
- `contracts/` — shared source-of-truth for endpoints, socket event names, roles, pricing, validation, and response formats

## Setup

1. Ensure PostgreSQL is running on `127.0.0.1:5432` and create the database `sawari_db`.
2. Copy environment variables:
   - `cp .env.example .env`
3. Backend setup:
   - `cd backend`
   - `npm install`
   - `npm run generate`
   - `npm run migrate`
   - `npm run dev`
4. Admin setup:
   - `cd admin`
   - `npm install`
   - `npm run dev`
5. Mobile setup:
   - `cd mobile`
   - `npm install`
   - `npm run start`

## Notes

- The root `contracts/` folder is the shared source of truth for cross-service constants.
- The backend Prisma schema is configured for local PostgreSQL using `DATABASE_URL`.
- Mobile and admin scaffolds are initialized for later development.
