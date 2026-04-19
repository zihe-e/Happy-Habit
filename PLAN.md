# Happy Habit — Implementation Plan

## App Summary

Happy Habit is a personal productivity PWA with four feature modules: Calendar, To-Do, Budget Tracker, and Habit Tracker. It syncs in real time across Mac and iPhone via Supabase Realtime and is deployed on Vercel.

---

## Phase 1: Project Scaffolding (START HERE)

Goal: A running Vite + React + TypeScript app with all tooling wired up and a passing build.

### 1.1 — Initialize the Vite project

```bash
cd /Users/hanjihee/Jihee/Projects/happy-habit
npm create vite@latest . -- --template react-ts
npm install
```

Acceptance criteria:
- `npm run dev` starts a dev server with no errors
- `npm run build` produces a `dist/` folder with no TypeScript errors

### 1.2 — Install and configure Tailwind CSS

```bash
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p
```

Edit `tailwind.config.js`:
- Set `content` to `["./index.html", "./src/**/*.{ts,tsx}"]`
- Add `darkMode: 'class'` for future dark mode support

Edit `src/index.css`:
- Replace contents with the three Tailwind directives:
  `@tailwind base;`, `@tailwind components;`, `@tailwind utilities;`

Acceptance criteria:
- A Tailwind utility class applied to any element in `App.tsx` visibly takes effect in the browser

### 1.3 — Install shadcn/ui

```bash
npx shadcn@latest init
```

During the interactive prompt, select:
- TypeScript: Yes
- Style: Default
- Base color: Slate
- CSS variables: Yes
- Tailwind config: `tailwind.config.js`
- Components directory: `src/components/ui`
- Utils path: `src/lib/utils`
- React Server Components: No

Add the Button component to verify the setup:
```bash
npx shadcn@latest add button
```

Acceptance criteria:
- `src/components/ui/button.tsx` exists
- `src/lib/utils.ts` with `cn()` helper exists
- Button renders in `App.tsx` with correct shadcn styling

### 1.4 — Install and configure Supabase client

```bash
npm install @supabase/supabase-js
```

Create `.env.local` at the project root (never commit this file):
```
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

Populate `src/lib/supabase.ts`:
```ts
import { createClient } from '@supabase/supabase-js'
import type { Database } from './database.types'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string

export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey)
```

Create a placeholder `src/lib/database.types.ts` (will be replaced by generated types in Phase 2):
```ts
export type Database = Record<string, never>
```

Add `.env.local` to `.gitignore`.

Acceptance criteria:
- `supabase` client is importable with no TypeScript errors
- No secrets appear in any committed file

### 1.5 — Install Zustand

```bash
npm install zustand
```

Create `src/store/index.ts` as an empty barrel file for now:
```ts
// Feature stores will be added per module in Phase 4
export {}
```

Acceptance criteria:
- Zustand is in `package.json` dependencies
- No TypeScript errors

### 1.6 — Install and configure vite-plugin-pwa

```bash
npm install -D vite-plugin-pwa
```

Edit `vite.config.ts` to add the plugin:
```ts
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      manifest: {
        name: 'Happy Habit',
        short_name: 'HappyHabit',
        description: 'Calendar, To-Do, Budget, and Habit Tracker',
        theme_color: '#ffffff',
        background_color: '#ffffff',
        display: 'standalone',
        start_url: '/',
        icons: [
          {
            src: '/icons/icon-192x192.png',
            sizes: '192x192',
            type: 'image/png'
          },
          {
            src: '/icons/icon-512x512.png',
            sizes: '512x512',
            type: 'image/png'
          }
        ]
      }
    })
  ]
})
```

Create placeholder icon files in `public/icons/` (can be blank PNGs for now; replace with real assets before Phase 5).

Acceptance criteria:
- `npm run build` completes without errors
- A `dist/manifest.webmanifest` file is generated

### 1.7 — Set up path aliases

Edit `vite.config.ts` to add resolve aliases:
```ts
resolve: {
  alias: {
    '@': '/src'
  }
}
```

Edit `tsconfig.json` paths:
```json
"baseUrl": ".",
"paths": {
  "@/*": ["src/*"]
}
```

Acceptance criteria:
- Imports using `@/lib/supabase` resolve correctly
- `npm run build` still passes

### 1.8 — Final Phase 1 verification

Run the following and confirm both pass:
```bash
npm run dev      # app loads in browser with no console errors
npm run build    # exits 0, no TypeScript errors
```

Update `PROJECT_STATUS.md`: mark Phase 1 complete, move to Phase 2.

---

## Phase 2: Supabase Schema + Auth

Goal: Supabase project is connected, all four feature tables are created, Row Level Security is enabled, and users can sign in with email/password or magic link.

High-level tasks:
- Create Supabase project via dashboard
- Generate and commit `src/lib/database.types.ts` using Supabase CLI (`supabase gen types typescript`)
- Design and run SQL migrations for tables: `todos`, `habits`, `habit_logs`, `budget_transactions`, `calendar_events`
- Enable RLS on all tables with policies scoped to `auth.uid()`
- Wire up Zustand `authStore` with session state
- Build `LoginPage` and `SignUpPage` components using shadcn/ui Form + Input + Button
- Protect all routes — unauthenticated users redirect to `/login`
- Enable Supabase Realtime on all tables

Acceptance criteria:
- A user can sign up, log in, and log out
- Each user can only read and write their own rows
- Realtime channel subscription receives INSERT/UPDATE/DELETE events

---

## Phase 3: Core UI Shell

Goal: A mobile-first app shell with bottom navigation (mobile) and sidebar navigation (desktop) that routes to each of the four feature pages.

High-level tasks:
- Install React Router v6 (`react-router-dom`)
- Create top-level route structure: `/`, `/todo`, `/budget`, `/habits`
- Build `AppShell` layout component with:
  - Bottom tab bar on mobile (Calendar, To-Do, Budget, Habits icons)
  - Left sidebar on desktop (same items, with labels)
- Create four empty page components: `CalendarPage`, `TodoPage`, `BudgetPage`, `HabitsPage`
- Add a global header with app name and user avatar / logout button
- Confirm layout is usable on a 375px-wide viewport (iPhone SE baseline)

Acceptance criteria:
- Tapping each nav item routes to the correct page
- No horizontal scroll on a 375px viewport
- `npm run build` passes

---

## Phase 4: Feature Modules

Each sub-phase can be developed independently once the UI shell and Supabase schema are in place.

### Phase 4a — To-Do List

User story: As a user, I can create, complete, and delete tasks. Tasks sync instantly across devices.

Key tasks:
- `todosStore` (Zustand) with optimistic updates
- `TodoPage` with input field and task list
- Supabase Realtime subscription for `todos` table
- Support due dates and done/undone toggle

### Phase 4b — Habit Tracker

User story: As a user, I can define daily habits and check them off each day. I can see a streak count and monthly completion grid.

Key tasks:
- `habitsStore` (Zustand)
- `HabitsPage` with habit list and daily check-in
- `HabitCalendarGrid` component (month view, colored cells for completion)
- Streak calculation logic (pure TypeScript utility, no `any`)
- `habit_logs` table records one row per habit per day

### Phase 4c — Budget Tracker

User story: As a user, I can log income and expenses, tag them by category, and see a monthly summary.

Key tasks:
- `budgetStore` (Zustand)
- `BudgetPage` with transaction list and add-transaction form
- Category selector (Food, Transport, Health, Income, Other)
- Monthly totals and simple bar chart (use shadcn/ui or lightweight chart library)
- `budget_transactions` table with `amount`, `category`, `note`, `date`, `type` (income/expense)

### Phase 4d — Calendar

User story: As a user, I can view a monthly calendar that shows events, tasks due, and habit completions on each day.

Key tasks:
- `CalendarPage` with month grid view
- Aggregate data from `todos`, `habit_logs`, and `calendar_events` per day
- Day detail drawer (slide up on mobile) showing items for selected day
- Add/edit/delete calendar events
- `calendar_events` table with `title`, `date`, `start_time`, `end_time`, `color`

---

## Phase 5: PWA + Vercel Deployment

Goal: App is installable on iPhone and Mac, loads offline, and is live on a Vercel URL.

High-level tasks:
- Replace placeholder icons with real 192x192 and 512x512 PNGs
- Configure service worker caching strategy (network-first for API, cache-first for static assets)
- Test PWA install prompt on iOS Safari and Chrome
- Set up Vercel project, connect to git repository
- Add all `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` as Vercel environment variables
- Configure Vercel to treat all routes as SPA (single rewrite rule `/* -> /index.html`)
- Run Lighthouse PWA audit — target score 90+
- Set up a custom domain if desired

Acceptance criteria:
- App is installable from Safari on iPhone
- App shell loads when offline (Supabase calls gracefully show a cached or empty state)
- Vercel deployment URL is publicly accessible
- `npm run build` passes in CI

---

## Risk Register

| Risk | Likelihood | Impact | Mitigation |
|------|-----------|--------|------------|
| Supabase Realtime latency on mobile networks | Medium | Medium | Use optimistic UI updates in Zustand; show stale data while resyncing |
| iOS Safari PWA limitations (no push notifications, limited storage) | High | Low | Scope PWA features to install + offline shell only; no push in v1 |
| TypeScript strict mode slowing down iteration | Low | Low | Keep strict mode on; use type generation from Supabase CLI |
| shadcn/ui component version conflicts | Low | Medium | Pin shadcn CLI version; do not eject components unnecessarily |

---

_Last updated: 2026-04-18_
