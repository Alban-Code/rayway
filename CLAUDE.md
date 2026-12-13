# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What the project is

Rayway is a One Piece TCG companion: a monorepo of three apps sharing one PostgreSQL database. Each app has its own `CLAUDE.md` with its stack, commands and quirks.

```
apps/api   NestJS 11 + Prisma 7 REST API   (npm workspace)
apps/web   React 19 + Vite SPA             (npm workspace)
apps/ai    Python 3.13: game-log replay engine + card coach (not a workspace)
```

## Why it works the way it does

- `apps/web` (5173) and `apps/api` (3000) run on different origins and authenticate with session cookies, so CORS and `trustedOrigins` in the API must match the web origin.
- `apps/ai` queries the same database as the API directly through `psycopg`, so it depends on the schema owned by `apps/api/prisma/schema.prisma`.

## How Claude should operate within it

```bash
npm install
npm run dev:api     # port 3000
npm run dev:web     # port 5173
```

- Set up `apps/api/.env` as described in `README.md` before starting the API.
- Put app-specific rules in that app's `CLAUDE.md`, not here.

## Agent skills

### Issue tracker

Issues are tracked in GitHub Issues (`Alban-Code/rayway`) via the `gh` CLI. See `docs/agents/issue-tracker.md`.

### Triage labels

Default labels: `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: `GLOSSARY.md` and `docs/adr/` at the repo root. See `docs/agents/domain.md`.
