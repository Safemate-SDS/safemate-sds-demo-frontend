# SafeMate — Scam Detection Frontend (`safemate-sds-frontend`)

Svelte 5 + SvelteKit + TypeScript + Tailwind CSS v4 frontend for SafeMate AI scam detection.

## Development Server & Scripts

- `pnpm dev` — Vite dev server on `$PORT` (default `8443`, `strictPort: true` configured in `vite.config.ts`)
- `pnpm check` — Runs `svelte-kit sync && svelte-check --tsconfig ./tsconfig.json`
- `pnpm build` — Builds SSR + client production bundle via `vite build`
- `pnpm preview` — Serves the production build on `$PORT` (default `8443`)

Hot reload reflects source changes immediately. If global CSS rules in `src/app.css` appear stale in dev mode, restart the dev server.

## Project Structure

This is the canonical project structure. Start with task-relevant files below; only inspect other files when required or when the repository contradicts this guide.

- `src/app.html` — HTML shell with pre-paint `<script>` applying `data-theme` and `lang` from `sessionStorage` before first paint
- `src/app.css` — Tailwind CSS v4 (`@import "tailwindcss";`), Google Fonts (`Inter`, `Kantumruy Pro`, `Noto Sans Khmer`), `@theme` tokens, Sentinel Dark/Light CSS variables, component styles, and `html[lang="km"]` rules
- `src/routes/+layout.svelte` — Global shell (`Navbar`, `MobileNav`, `QuickActionsFab`, `AccountModals`, `Toast`, `BackgroundResultToast`), `lang`/`data-theme` sync, and client hydration of `authStore`
- `src/routes/+page.svelte` — Primary Analyze input page (`message`, `url`, `screenshot`) with `QuotaBar`
- `src/routes/analysis/[id]/+page.svelte` — URL-driven full-screen analysis overlay (polls `api.getAnalysis(id)` while `PENDING` or `RUNNING`)
- `src/routes/result/[id]/+page.ts` — `307` redirect to `/analysis/[id]`
- `src/routes/history/+page.svelte` — Past analyses history view
- `src/routes/community/+page.svelte` — Community scam feed
- `src/routes/community/report/+page.svelte` — Community scam report submission form
- `src/routes/community/report/[id]/+page.svelte` — Community report detail & comments
- `src/routes/my-reports/+page.svelte` — User's submitted reports
- `src/routes/moderation/+page.svelte` — Moderator review queue (demo)
- `src/routes/guide/+page.svelte` — Scam Guide educational cards
- `src/lib/api/` — Typed API layer (`types.ts`, `index.ts` exporting `api`, `mock.ts`, `http.ts`); swap `mockApi` for `httpApi` in `index.ts` to connect to the REST backend
- `src/lib/state/` — Svelte 5 rune stores (`app.svelte.ts`, `auth.svelte.ts`, `theme.svelte.ts`)
- `src/lib/i18n/` — Runes-based i18n store (`index.svelte.ts`) and translation dictionaries (`locales/en.json`, `locales/km.json`)
- `src/lib/components/` — Domain-grouped components (`account/`, `analysis/`, `community/`, `guide/`, `history/`, `layout/`, `quick-actions/`)
- `static/` — Static assets (`favicon.png`, `safemate-logo.png` for Light mode, `safemate-logo-dark.png` for Dark mode)
- `package.json` — Dependencies, scripts, and `#lib/*` subpath imports
- `vite.config.ts` — Vite 8, Tailwind CSS v4, and SvelteKit configuration (note `svelte.config.js` is not used)
- `tsconfig.json` — Strict TypeScript configuration extending `$app/tsconfig`
- `.mise.toml` — Toolchain versions

## Dependencies & Stack Conventions

- **Runtime & Framework**: `svelte@^5.60.2`, `@sveltejs/kit@^3.5.0`, `@sveltejs/adapter-auto@^9.0.0`, `typescript@^6.0.3`
- **Styling & UI**: `tailwindcss@^4.3.5`, `@tailwindcss/vite@^4.3.5`, `bits-ui@^2.23.0`, `@lucide/svelte@^1.87.0`, `@internationalized/date@^3.8.1`
- **Subpath imports**: Use `#lib/api` and `#lib/*` (configured in `package.json` `"imports"`), not `$lib/*`.
- **Svelte 5 runes**: Use `$state`, `$derived`, `$effect`, `$props`, and `{@render ...}` snippets. Avoid `$effect` blocks that both read and write the same `$state`; use `onMount` for one-time browser initialization and window listeners.
- **SvelteKit 3 APIs**: Import `browser` from `$app/env`, `page` from `$app/state`, and use `goto(url, { replace, reset })` (`GotoOptions` in SvelteKit 3).
- **Data vs UI**: Keep mock data and polling behind `src/lib/api/`; UI consumes risk/flag/advice codes and translates them via `t(...)` in `src/lib/i18n/index.svelte.ts`.

## Styling ("Sentinel" Design System)

This project uses **Tailwind CSS v4** via `@tailwindcss/vite` imported in `src/app.css` with `@import "tailwindcss";` (no Tailwind or PostCSS config files needed). Keep global CSS `@import` statements first, and place global element resets/defaults inside `@layer base { ... }` so `@layer utilities` classes continue to take precedence.

- **Themes**: Sentinel Dark is the default (`--bg: #0a0f1a`, `--surface: #121a2b`, `--border: #1f2a44`, `--text: #e6edf7`, `--muted: #8b98b5`, `--primary: #22d3ee`, `--primary-ink: #04202a`); Light mode overrides tokens under `html[data-theme="light"]`.
- **Logos**: `BrandLogo.svelte` renders both `/safemate-logo-dark.png` and `/safemate-logo.png`, switching via CSS on `html[data-theme="light"]` to prevent SSR hydration mismatches or flashes.
- **Risk colors**: Reserve `--risk-safe` (`#34d399`), `--risk-suspicious` (`#fbbf24`), `--risk-dangerous` (`#f43f5e`), and `--risk-unknown` (`#8b98b5`) strictly for risk and verdict semantics.
- **Khmer (`km`) typography**: Uses `Kantumruy Pro` / `Noto Sans Khmer` with `line-height: 1.7` on prose (`html[lang="km"]`), no italics, no letter-spacing, and flexible button/chip sizing (`white-space: normal; height: auto`) so Khmer glyphs never clip.

## Accounts, Quotas & Quick Actions

- **Quotas (`src/lib/state/auth.svelte.ts`)**: Guests receive `1` analysis per input type (`message`, `url`, `screenshot`). Registered accounts use the Normal plan with `3` analyses per input type per local calendar day (persisted in `localStorage`); higher plans are displayed as `Coming soon`.
- **Navbar Menu (`src/lib/components/layout/Navbar.svelte`)**: Includes account/plan status, `My Reports`, `Moderator`, `Try Telegram bot`, `Download app (Android, iOS)`, Theme/Language settings, and `Sign out`.
- **Quick Actions FAB (`src/lib/components/quick-actions/QuickActionsFab.svelte`)**: Always renders 4 actions (`Check a message`, `Upload screenshot`, `Check a link`, `Report a scam`). Supports viewport-clamped dragging with edge-aware menu flipping on desktop (`> 760px`), stays docked in the bottom bar on mobile (`<= 760px`), and plays an infinite float/pulse idle animation until the user interacts with it.
