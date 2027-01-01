# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What the project is

REST API for the Rayway One Piece TCG companion. NestJS 11 (ESM, NodeNext), Prisma 7 on PostgreSQL, Better Auth via `@thallesp/nestjs-better-auth`, tests with Vitest 4.

```
src/{cards,decks,types,products,users,auth}/   feature modules: controller, service, dto/, internal/
src/mail/                             SMTP transport and email texts
src/ingestion/punk-records/           card import from the buhbbl/punk-records git repo
src/generated/prisma/                 Prisma client (gitignored)
prisma/  docs/  http/                 schema + migrations, reference docs, manual .http scenarios
```

`decks` is partly done: `GET` and `POST` exist, `PATCH` and `DELETE` are pending. Routes are under `/api/`, Swagger at `/api/docs`.

## Why it works the way it does

- **Multi-language data.** Each entity is a language-neutral core plus `<Entity>Translation` rows, with English as fallback (`pickByLang`). Adding a language is an `INSERT`, not a migration. `CardType` is the join table for in-game types, unrelated to `Card.category` (Leader, Character, Event, Stage, Don).
- **Deck rules** (`decks/internal/assertDeckRules`): leader, color intersection, at most 4 copies per `Card.code`, at most 50 cards, no DON!! or Leader in the main deck.
- **Auth guard is global.** Routes are protected unless they opt out with `@AllowAnonymous()`, as the cards routes do.
- **Access is declared.** `test/integration/access.test.ts` fails on any route it does not list; add new routes there and in `docs/securite.md` (repo root). Better Auth routes the web app does not call are closed by `CLOSED_PATHS` in `auth.ts`.
- **Input caps** live in `src/common/limits.ts`, mirrored by `apps/web/src/lib/limits.ts`.
- **Email verification is required.** `sign-up` opens no session; the link is followed first. Emails go through `src/mail/` over SMTP, are never awaited (response time would reveal whether an address exists), and are logged to the console when `SMTP_URL` is unset. Integration tests replace `nodemailer` and read `test/integration/outbox.ts`.
- **`internal/`** holds each module's Prisma `include` objects, `mapX` row-to-DTO functions and `buildXWhere` builders.
- **App-wide settings** (global pipes, prefix, CORS) go in `src/configure-app.ts`, shared by `main.ts` and the integration tests. Set in `main.ts`, they would not be tested.

## How Claude should operate within it

```bash
npm run build | lint | test
npm run test:int                                       # integration tests, needs Postgres (see README.md)
npx vitest run src/decks/internal/deck-rules.spec.ts   # one file
npx vitest run -t "nom du test"                        # one test by name
npx prisma migrate dev && npx prisma generate
npm run ingest:punk                                    # idempotent, incremental
```

- After any `schema.prisma` change, run `npx prisma generate` yourself. With the custom output path, `migrate dev` does not always regenerate the client, and the build then fails on stale types.
- Read `docs/database.md` before touching the schema and `docs/punk-records.md` before touching ingestion.
- The API refuses to start without the variables listed in `src/common/load-env.ts` (documented in the root `README.md`). Add new required ones there and in `vitest.integration.config.ts`.
- Better Auth returns 403 `MISSING_OR_NULL_ORIGIN` without a trusted `Origin` header. In curl or `.http` files, send `Origin: http://localhost:5173`.
