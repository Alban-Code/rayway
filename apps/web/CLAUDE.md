# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What the project is

React 19 SPA for the Rayway One Piece TCG companion. Vite 8, react-router 7 (SPA mode, no SSR), TanStack Query 5, `better-auth/react`, Tailwind 4 with shadcn/ui, `react-hook-form` + `zod`, Vitest 4.

```
src/api/         API client and typed calls
src/components/  auth, cards, layouts, ui
src/pages/  src/lib/
```

## Why it works the way it does

- The app runs on `localhost:5173` and the API on `localhost:3000`. Auth is a session cookie, so every API call must send it.
- In production both share one address: `VITE_API_URL` is set only in `.env.development`, and left unset at build time the API is called by relative path. A `.env.local` defining it would leak into `npm run build`.
- The wrapper in `src/api/` sets `credentials: 'include'` in one place so no call forgets it.

## How Claude should operate within it

```bash
npm run dev      # port 5173
npm run build    # tsc -b, then vite build
npm run lint
npm test
```

- Screen tests are `*.spec.tsx` (jsdom, Testing Library). `renderApp` in `src/test/` opens the real routes and MSW stands in for the API: declare every request the screen makes, an undeclared one fails the test.
- In production Caddy sends a CSP (`deploy/Caddyfile`) that `npm run dev` does not: add any new external origin there. It forbids `eval`, hence `src/lib/zodConfig.ts`.
- The Playwright journeys in `e2e/` (repo root, `npm run test:e2e`) find elements by their French labels: run them after changing a label on a screen they cross (navbar, sign-up, sign-in, account, deck list, editor and detail).
- Call the API through the wrapper in `src/api/`. A raw `fetch` without `credentials: 'include'` loses the session and the API answers as if logged out.
- No user-facing text in components: add the key to `src/i18n/locales/en.ts` and `fr.ts`, then use `t()`. Functions outside React return keys. French game terms are the ones printed on French cards.
- A new interface language is a file in `src/i18n/locales/` declared in `src/i18n/language.ts` and `resources.ts`.
