# MilkLog

MilkLog tracks daily milk deliveries, household billing, and shared household records. The frontend uses React, TypeScript, Vite, Tailwind CSS v4, and selected BeUI components; Supabase provides authentication, storage, and realtime updates.

Choose a light or dark appearance that is saved in this browser. Each delivery keeps its own litre rate and amount. Cow, Buffalo, and Goat milk can be logged separately on the same date, each with its own configurable default rate; historical entries retain their saved rate and amount. Billing summaries, analytics, backups, and CSV exports use those saved entry amounts. The Analytics section also includes a 12-calendar-month trend independent of billing cycles.

## Multiple milk types database migration

Before deploying this version, run `supabase/migrations/202612280001_multiple_milk_types.sql` in the Supabase SQL Editor (or apply it with the Supabase CLI). It adds `milk_type` and the three per-type settings rates, migrates all existing delivery rows to **Buffalo**, and changes the unique key to household + date + milk type. Existing saved quantities, rates, and amounts are preserved. The initial Cow and Goat default rates are set to ₹85/L and can be changed in Settings; Buffalo inherits each household's previous rate.

Older local-storage data and JSON backups are also migrated on read: single-entry dates are interpreted as Buffalo. CSV exports now include a Milk Type column.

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
