# Happy Habit — Project Rules

## App
React + Vite PWA. Calendar, To-Do, Budget Tracker, Habit Tracker.
Syncs across Mac and iPhone via Supabase Realtime.

## Stack
- React 18 + TypeScript + Vite
- Tailwind CSS + shadcn/ui
- Zustand (state)
- Supabase (auth + db + realtime)
- Vercel (deploy)
- vite-plugin-pwa

## Rules
- Never use `any` in TypeScript
- Mobile-first design always
- All DB access via Supabase typed client
- No secrets in code — use .env
- Run `npm run build` before marking tasks done
- Keep PROJECT_STATUS.md updated after every session