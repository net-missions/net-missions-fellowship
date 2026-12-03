# Church Site Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Turn the building fund page into a four-page church website with no payments and no placeholder content.

**Architecture:** Same Vite single-page app. All church facts live in `src/content/church.ts`; pages render from it inside one shared `Layout`.

**Tech Stack:** React 18, TypeScript, react-router-dom 6, Tailwind 3, shadcn, Vitest + Testing Library (new).

**Spec:** `docs/superpowers/specs/2026-12-03-church-site-design.md`

## Global Constraints
- Branch `church-site`. No push. No commits unless the user asks.
- Publish only the facts in the spec's table. Nothing invented.
- No payment, database or form-submission code.
- Routes: `/`, `/youth`, `/give`, `/contact`; `/donate` redirects to `/give`.

## Review Focus
- Opening `/give` or `/donate` directly on Vercel returns the app, not a 404.
- Following a nav link while scrolled down starts the new page at the top.
- Facebook embed blocked or not loading still leaves a working link.
- A 375px phone shows no sideways scrolling.
- Mobile menu closes after choosing a page.

### Task 1: Baseline
- [ ] `git switch -c church-site`, `npm ci`, record `npm run build` and `npm run lint` results.

### Task 2: Content and tests
**Files:** Create `src/content/church.ts`, `src/test/setup.ts`, `src/test/site.test.tsx`; modify `package.json` (`"test": "vitest run"`), `vite.config.ts`.

**Produces:** `church` object: `name`, `city`, `address`, `email`, `facebookUrl`, `youthFacebookUrl`, `services: {day, time, name}[]`, `mapEmbedUrl`, `directionsUrl`, `buildingFund: {goal: 18000000, raised: 0}`. `App` renders `AppRoutes` inside `BrowserRouter`; `AppRoutes` is exported for tests.

- [ ] Write tests: each route shows its heading; `/donate` shows the Give heading; unknown route shows 404; no page contains `Faith Avenue`, `555`, `501(c)(3)`, `Sarah Johnson`, `2024`; `/give` has no `<form>`; header links resolve to the four routes; mobile menu closes on selection; navigation calls `window.scrollTo(0, 0)`.
- [ ] Run `npm test`; expect failures.

### Task 3: Layout and pages
**Files:** Create `src/components/Layout.tsx`, `ScrollToTop.tsx`, `ServiceTimes.tsx`, `WatchOnline.tsx`, `FindUs.tsx`, `src/pages/Home.tsx`, `Youth.tsx`, `Give.tsx`, `Contact.tsx`, `vercel.json`; modify `App.tsx`, `Header.tsx`, `Footer.tsx`, `FundingProgress.tsx`, `NotFound.tsx`, `index.html`, `index.css`.

- [ ] Build the pages per the spec's table; `FundingProgress` reads `church.buildingFund`; `vercel.json` rewrites all paths to `/index.html`.
- [ ] Run `npm test`; expect all pass.

### Task 4: Remove old code
- [ ] Delete `Hero`, `Mission`, `Impact`, `Donation`, old `Contact` components, `pages/Index.tsx`, `pages/Donate.tsx`, `lib/paymongo.ts`, `lib/supabase.ts`, `supabase/`, `SUPABASE_SETUP.md`; uninstall `@supabase/supabase-js`, `axios`; update `README.md`.
- [ ] `npm test`, `npm run build` pass; `npm run lint` adds no new problems.

### Task 5: Browser check
- [ ] Run the dev server; check every route at 1280px and 375px, the console, links, map and Facebook embed.
