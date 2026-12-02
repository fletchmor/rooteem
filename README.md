<p align="center">
  <img src="frontend/public/Rooteem.png" alt="Rooteem" width="420" />
</p>

<p align="center">
  Teemwork, not solo effort — an accountability app that pairs a supporter and a doer.
</p>

<p align="center">
  <!-- Replace <owner>/<repo> once pushed to its final GitHub location -->
  <img src="https://github.com/<owner>/<repo>/actions/workflows/ci.yml/badge.svg" alt="CI status" />
  <img src="https://img.shields.io/badge/license-All%20Rights%20Reserved-lightgrey" alt="License" />
</p>

---

## What is Rooteem

Rooteem pairs a **STU** (Supported Team User — the person doing the task) with a
**SAM** (Supporter & Accountability Mate — the person helping them). The core
idea is **Teemwork**: for each step of a task, a SAM marks it either a *Teem
effort* (something they tackle alongside the STU) or *flying solo* (something
the STU handles independently) — so accountability is explicit and
collaborative rather than left to willpower alone.

A proprietary communication layer, the **KLM (Kindness Language Model)**,
shapes how the app phrases reminders and nudges so they read as supportive
rather than nagging.

Beyond the web app, Rooteem extends into hardware: a physical **ESP32**
reminder screen and a native **iPad companion app** let a STU interact with
their schedule directly — acknowledging or completing tasks with no login of
their own.

## Architecture

```
┌────────────────┐        ┌──────────────────┐        ┌──────────────┐
│  React + Vite   │ ─────▶ │  Express + TS API │ ─────▶ │  PostgreSQL   │
│  (SAM web app)  │  JWT   │   (Prisma ORM)    │        │   (Neon)      │
└────────────────┘        └──────────────────┘        └──────────────┘
                                   ▲
                                   │ device-scoped bearer token
                                   │ (no SAM credentials involved)
                     ┌─────────────┴─────────────┐
                     │                            │
             ┌───────────────┐           ┌─────────────────┐
             │  iPad app      │           │  ESP32 reminder  │
             │  (SwiftUI,     │           │  screen          │
             │  separate repo)│           │                  │
             └───────────────┘           └─────────────────┘
```

Key decisions and why they were made:

- **React + TypeScript + Vite** for the SAM-facing SPA — fast dev iteration and
  a typed component tree for a UI with many interrelated views (dashboard,
  weekly planner, guided setup wizard).
- **Express + TypeScript** for the API rather than a heavier framework — the
  surface area is a small number of resource-oriented routes (`stus`,
  `tasks`, `completions`, `devices`), so a minimal framework keeps the
  request/response flow easy to follow end to end.
- **Prisma + PostgreSQL (Neon)** for the data layer — schema-as-code
  migrations keep the database and the TypeScript types in lockstep as the
  model evolves (five migrations so far, including two additive ones for the
  device-pairing feature).
- **Two independent auth schemes** — SAM accounts use a 7-day JWT; devices
  (ESP32 and iPad) use a separate non-expiring bearer token
  (`deviceId.secret`, only the bcrypt hash stored) scoped to one STU. Keeping
  these separate means a compromised device token can never be used to act as
  a SAM, and vice versa.
- **helmet, express-rate-limit, and a CORS allowlist** on the API — baseline
  hardening for a publicly reachable backend handling auth and email.

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React 19, TypeScript, Vite, React Router |
| Backend | Express 4, TypeScript, run via `tsx` |
| Database | PostgreSQL (Neon), accessed through Prisma |
| Auth | JWT (`jsonwebtoken` + `bcryptjs`) for SAM accounts; bcrypt-hashed bearer tokens for devices |
| AI | Anthropic SDK (`@anthropic-ai/sdk`) powering in-app tips |
| Email | Nodemailer over SMTP (beta signup confirmations) |
| Infra | Docker Compose for local dev, Vercel (frontend) + Railway (backend) in production |
| CI/CD | GitHub Actions (build, lint, typecheck, secret scanning) + Dependabot |

## Security

- **No secrets ship in this repository.** Every credential lives in a
  gitignored `.env` file; `backend/.env.example` and `frontend/.env.example`
  document the required variable names without real values.
- **CI runs `gitleaks`** on every push and pull request against the full git
  history, and **Dependabot** opens weekly PRs for outdated dependencies.
- **`package.json`'s `overrides` field** pins `qs` and `@stablelib/ed25519`
  past known CVEs in transitive dependencies of `express` and
  `@anthropic-ai/sdk` respectively — both audited to `0 vulnerabilities`
  with `npm audit` as of the versions in this repo.

## Repository structure

```
frontend/src/
  components/     # Landing page sections (Navbar, Hero, Teamwork, KLM, etc.)
  pages/          # Full-page routes (Features, Teemwork, KLM, Login, Privacy)
  sam/            # Authenticated SAM app (dashboard, wizard, weekly view, etc.)

backend/src/
  routes/         # auth, chat, stus, tasks, completions, devices, device, beta
  lib/            # prisma, language_library, system_prompt, deviceToken
  middleware/     # auth, deviceAuth

docs/             # API & schema reference
.github/          # CI workflow and Dependabot config
```

## Getting started

### Option A — Docker Compose (recommended)

```bash
cp backend/.env.example backend/.env.dev   # fill in the values
docker compose up
```

This starts Postgres, the backend (`localhost:3001`), and the frontend
(`localhost:3000`) together, with hot reload on both.

### Option B — Manual

```bash
npm install                                     # installs both workspaces

cp backend/.env.example backend/.env            # fill in the values
cp frontend/.env.example frontend/.env

npm run db:push --workspace=backend             # apply the Prisma schema
npm run dev:backend                             # localhost:3001
npm run dev:frontend                            # localhost:3000 (separate shell)
```

### Environment variables

| Variable | Where | Purpose |
|---|---|---|
| `DATABASE_URL` | `backend/.env` | PostgreSQL connection string |
| `JWT_SECRET` | `backend/.env` | Signs SAM auth tokens — generate with `node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"` |
| `PORT` | `backend/.env` | API port (default `3001`) |
| `ANTHROPIC_API_KEY` | `backend/.env` | Powers the in-app AI tips |
| `FRONTEND_URL` | `backend/.env` | Added to the CORS allowlist in production |
| `SMTP_HOST` / `SMTP_PORT` / `SMTP_SECURE` / `SMTP_USER` / `SMTP_PASS` / `SMTP_FROM` | `backend/.env` | Beta signup confirmation email |
| `VITE_API_URL` | `frontend/.env` | Base URL the SPA calls for the API |

None of these are required to run `npm run build` or CI — they're only
needed to actually start the servers.

## API & schema reference

See [`docs/api-and-schema.md`](docs/api-and-schema.md) for the full database
schema and every API endpoint, including the device-pairing flow that backs
the ESP32 and iPad integrations.

## License

All rights reserved — see [LICENSE](LICENSE).
