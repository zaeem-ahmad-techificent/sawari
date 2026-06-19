# Sawari Backend

Node.js + Express API server for the Sawari project.

## Prerequisites

- Node.js 18+ installed
- PostgreSQL running on `127.0.0.1:5432`
- A database named `sawari_db`
- `.env` copied from root `.env.example`

## Setup

```bash
cd backend
npm install
cp ../.env.example .env
npm run generate
npm run migrate
npm run dev
```

## Local development

- Backend API will run on `http://127.0.0.1:4000`
- Health check: `GET /health`
- Auth routes are mounted at `/api/auth`

## Notes

- The shared contracts folder is at `../contracts`
- The Prisma schema is configured to use the local PostgreSQL connection in `.env`
