# MilkLog

MilkLog tracks daily milk deliveries, household billing, and shared household records. The frontend is built with React, TypeScript, and Vite; Supabase provides authentication, storage, and realtime updates.

## Run locally

```sh
npm ci
npm run dev
```

Copy `.env.example` to `.env.local` and set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`. The ignored `.env.local` file is for local development and should not be committed.

Vite embeds `VITE_*` values in browser JavaScript, so these variables do **not** make a frontend key secret. The Supabase publishable/anon key is intended for browser use; never use a service-role key in this app. Protect data with verified Supabase Row Level Security policies on every household table.

## Deploy to GitHub Pages

The included GitHub Actions workflow builds and deploys the site when changes are pushed to `main`. In the repository settings, set **Pages → Build and deployment → Source** to **GitHub Actions**.

The Vite base path is configured for this repository (`/daily-milk-delivery-tracker/`). If the repository is renamed or served from a custom domain, update `base` in `vite.config.ts`.

Set repository Actions variables named `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`; the deployment workflow fails early if either is missing. Add `https://makgaur.github.io/daily-milk-delivery-tracker/` to the Supabase Auth redirect URL allowlist and set it as the site URL if that is where the app will be hosted.
