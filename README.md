# AI-Powered Social Macro Tracking Platform

A production-grade AI SaaS for tracking daily macros with friends: AI chat input, coach insights, friend leaderboards, and weekly/monthly analytics. Built for **Netlify** (frontend) and **Supabase** (backend + auth + Edge Functions).

## Tech stack

- **Frontend:** React, Vite, TypeScript, TailwindCSS, Framer Motion, Zustand, React Query, Recharts
- **Backend:** Supabase (Postgres, Auth with Google OAuth, Edge Functions)
- **AI:** OpenAI structured outputs (only in Edge Functions; keys never exposed to frontend)

## Features

- **Daily dashboard:** Animated macro rings (calories, protein, carbs, fat), editable limits, floating chat input
- **AI coach:** Daily/weekly insights, warnings (e.g. protein/fiber ratio), praise
- **Social:** Search friends by email, send/accept requests, leaderboard (streak, protein adherence, macro balance)
- **Weekly analytics:** Calorie trend line, protein bars, macro balance radar
- **Monthly analytics:** Stacked macro chart, fiber trend
- **Advanced metrics:** `macro_balance_score`, `protein_fiber_ratio`, `consistency_score`, `streak_count` (used in compare-friends and leaderboard)

## Project structure

```
frontend/           # Vite + React app
  src/
    app/
    pages/
    features/
    components/
    components/ui/
    components/macro/
    components/social/
    components/chat/
    charts/
    hooks/
    store/
    lib/
    types/
supabase/
  migrations/       # DB schema + RLS + streak trigger
  functions/
    parse-macros/   # Parse food text → macros (OpenAI), upsert daily_logs + entries
    generate-insights/  # Weekly/daily insights (OpenAI)
    compare-friends/    # Leaderboard + metrics
```

## Local setup

### 1. Supabase

1. Create a project at [supabase.com](https://supabase.com).
2. Enable Google OAuth in Authentication → Providers.
3. Run migrations (Dashboard → SQL or CLI):

```bash
cd supabase
supabase link --project-ref YOUR_REF
supabase db push
```

4. Set Edge Function secrets (Dashboard → Edge Functions → Secrets):

- `OPENAI_API_KEY` – your OpenAI API key

5. Deploy Edge Functions:

```bash
supabase functions deploy parse-macros
supabase functions deploy generate-insights
supabase functions deploy compare-friends
```

### 2. Frontend

```bash
cd frontend
cp .env.example .env
# Edit .env with VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY from Supabase → Settings → API
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173). Sign in with Google and start logging food in natural language.

## Deployment

### Frontend (Netlify)

- Connect this repo to Netlify.
- Build command: `cd frontend && npm ci && npm run build`
- Publish directory: `frontend/dist`
- Add env vars: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`

Or one-click from Netlify; `netlify.toml` is already configured.

### Backend (Supabase)

- DB: apply migrations in the Supabase dashboard or via `supabase db push`.
- Edge Functions: deploy as above; ensure `OPENAI_API_KEY` is set in the project.

## Security

- OpenAI API key is used **only** in Supabase Edge Functions (server-side).
- Supabase RLS policies restrict all tables by `auth.uid()`.
- Frontend uses only `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` (public anon key).

## Database (summary)

- **profiles** – id, email, display_name, avatar_url (synced from Auth)
- **daily_logs** – user_id, date, calories, protein, carbs, fat, fiber, limit_*
- **entries** – user_id, date, text_input, macros_json (raw chat + parsed macros)
- **friendships** – user_id, friend_id, status (pending | accepted | blocked)
- **streaks** – user_id, current_streak_days, longest_streak_days (updated by trigger on daily_logs)
- **ai_insights** – user_id, scope (daily | weekly), summary, warning, praise

## License

MIT.
