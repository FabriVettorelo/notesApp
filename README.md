# Notes App — Full Stack Implementation Exercise

A notes app with tagging and filtering, split into an independent SPA frontend and a
layered REST API backend.

## Stack

- **Frontend**: React 19 + TypeScript + Vite + Tailwind CSS 4 (`frontend/`)
- **Backend**: NestJS (Node.js) + TypeScript, layered as Controllers → Services → Repositories (`backend/`)
- **Database / ORM**: SQLite via Prisma 6 (`backend/prisma/schema.prisma`)

## Requirements / versions used

- **Node.js**: v24.11.0
- **npm**: 11.6.1
- **NestJS** (`@nestjs/core`): ^12.0.1
- **Prisma** (`@prisma/client`): ^6.19.3
- **React**: ^19.2.8
- **Vite**: ^8.3.0
- **Tailwind CSS**: ^4.3.3
- **TypeScript**: ^6.0.2

No global installs are required — `npm` and `npx` handle everything through each
project's own `package.json`.

## Running the app

From the repository root, on Linux/macOS (or WSL/Git Bash on Windows):

```bash
chmod +x run.sh   # first time only
./run.sh
```

This single command will:

1. Install backend dependencies.
2. Create `backend/.env` from `backend/.env.example` if it doesn't exist yet.
3. Generate the Prisma client and apply database migrations (creates `backend/prisma/dev.db`, a SQLite file — no external DB server needed).
4. Install frontend dependencies.
5. Start the backend (NestJS) on `http://localhost:3000/api`.
6. Start the frontend (Vite dev server) on `http://localhost:5173`.

Press `Ctrl+C` to stop both.

## Login 

**Login**: this app has a login screen backed by a real JWT session — the API
(`/api/notes`, `/api/tags`) rejects requests without a valid token. There's a
single demo user, no registration:

- **Email**: `example@example.com`
- **Password**: `example123`

Configurable via `AUTH_DEMO_EMAIL` / `AUTH_DEMO_PASSWORD` in `backend/.env`
(see `backend/.env.example`).

## Tests

```bash
cd backend
npm test          # unit tests
npm run test:e2e  # end-to-end tests
```

See [backend/README.md](backend/README.md#tests) for what's covered.

## Project structure and development phases

```
backend/    NestJS REST API (Controllers / Services / Repositories) + Prisma + SQLite
frontend/   React + Vite + TypeScript SPA
run.sh      One-command setup + start script
```
-  Phase 1 backend — REST API for notes (create, edit, delete, archive/unarchive, list active/archived)
-  Phase 1 frontend — UI wired to the API above (create, edit, delete, archive/unarchive, list all/active/archived, search)
-  Phase 2 — Tag/category support: add or remove categories on a note, filter the list by category (backend `GET /api/tags` + `?category=` filter, frontend category picker and filter chips)
-  Extra — Login screen with a demo user 
