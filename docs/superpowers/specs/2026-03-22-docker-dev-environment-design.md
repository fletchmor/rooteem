# Docker Local Dev Environment — Design Spec

**Date:** 2026-03-22
**Status:** Approved

## Overview

Add a fully containerized local development environment using Docker Compose. A single `docker-compose up` starts all three services with hot reload enabled for both frontend and backend.

## Services

| Service | Base Image | Port | Purpose |
|---|---|---|---|
| `postgres` | `postgres:16-alpine` | 5432 | Local PostgreSQL with named volume for data persistence |
| `backend` | `backend/Dockerfile.dev` | 3001 | Express + TypeScript via `tsx watch` |
| `frontend` | `frontend/Dockerfile.dev` | 3000 | React + Vite dev server |

## Files Created

- `docker-compose.yml` — root-level compose file defining all three services
- `backend/Dockerfile.dev` — dev image for backend (Node 20 Alpine, installs deps, runs `tsx watch`)
- `frontend/Dockerfile.dev` — dev image for frontend (Node 20 Alpine, installs deps, runs `vite`)
- `backend/.env.dev` — local dev env vars (git-ignored)

## Files Modified

- `frontend/vite.config.ts` — add `server.host: true` and `server.watch: { usePolling: true }` for macOS Docker compatibility

## Volume Strategy

- `backend/src/` and `frontend/src/` are bind-mounted into their containers for hot reload
- `node_modules` in each container are kept in **anonymous Docker volumes** — not mounted from the host — to avoid macOS filesystem incompatibilities
- A **named volume** (`postgres_data`) persists the database across `docker-compose down`

## Environment Variables

Backend reads from `backend/.env.dev` (loaded via `env_file` in compose):

```
DATABASE_URL=postgresql://postgres:postgres@postgres:5432/rooteem
JWT_SECRET=<dev-secret>
ANTHROPIC_API_KEY=<your-key>
PORT=3001
```

Postgres credentials (`postgres`/`postgres`) are hardcoded in compose — dev only, no secrets.

## Networking

All services share a Docker bridge network. The frontend Vite proxy rewrites `/api/*` to `http://backend:3001` inside the network (replacing the current `localhost:3001` proxy used outside Docker).

## Database Initialization

On first startup (or after schema changes), run:

```bash
docker-compose run backend npx prisma db push
```

This applies the Prisma schema to the local postgres container.

## Hot Reload

- **Backend:** any edit to `backend/src/**` triggers `tsx watch` auto-restart
- **Frontend:** any edit to `frontend/src/**` triggers Vite HMR (instant browser update)

## Developer Commands

```bash
# Start all services
docker-compose up

# Apply DB schema (first time or after prisma changes)
docker-compose run backend npx prisma db push

# Tail logs for one service
docker-compose logs -f backend

# Stop containers, keep postgres data
docker-compose down

# Stop and wipe postgres data
docker-compose down -v
```

## Out of Scope

- Production Docker images (prod deploys remain on Railway + Vercel)
- Docker-based CI/CD
- Redis or any additional services
