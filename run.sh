#!/usr/bin/env bash
set -e

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
BACKEND_DIR="$ROOT_DIR/backend"
FRONTEND_DIR="$ROOT_DIR/frontend"

echo "==> Installing backend dependencies"
cd "$BACKEND_DIR"
npm install

if [ ! -f .env ]; then
  echo "==> Creating backend/.env from .env.example"
  cp .env.example .env
fi

echo "==> Setting up database (Prisma generate + migrate)"
npx prisma generate
npx prisma migrate deploy

echo "==> Installing frontend dependencies"
cd "$FRONTEND_DIR"
npm install

if [ ! -f .env ]; then
  echo "==> Creating frontend/.env from .env.example"
  cp .env.example .env
fi

cleanup() {
  echo ""
  echo "==> Stopping backend"
  kill "$BACKEND_PID" 2>/dev/null || true
}
trap cleanup EXIT INT TERM

echo "==> Starting backend on http://localhost:3000/api"
cd "$BACKEND_DIR"
npm run start:dev &
BACKEND_PID=$!

echo "==> Starting frontend on http://localhost:5173"
cd "$FRONTEND_DIR"
npm run dev
