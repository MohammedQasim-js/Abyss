# ABYSS Supabase Setup Guide

## 1. Environment Variables
Add the following variables to your server environment (never commit real secrets):

```bash
NEXT_PUBLIC_SUPABASE_URL=https://<your-project-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<your-anon-key>
# Optional: only needed if server-side admin helpers in lib/supabase/admin.ts are used.
SUPABASE_SERVICE_ROLE_KEY=<your-service-role-key>
```

Set `NEXT_PUBLIC_*` before `npm run build` because Next.js inlines them into client bundles. `SUPABASE_SERVICE_ROLE_KEY` is strictly server-side (`lib/supabase/admin.ts`), is not required by current routes, and is never exposed to client bundles.

## 2. Run Non-Destructive SQL Migrations
Execute all four migration files in order via the Supabase SQL Editor or Supabase CLI (`supabase db push`):

1. `supabase/migrations/20261212000001_initial_abyss_schema.sql`
   - Creates `profiles`, `user_preferences`, `celestial_objects`, `learning_modules`, `journeys`, `journey_steps`, `journey_sessions`, `quiz_attempts`, `user_progress`, `chat_sessions`, and `chat_messages`.
   - Enables Row Level Security (RLS) on every table with owner-only write/read policies for private tables and read-only policies for public catalog tables.
   - Creates the `avatars` Storage bucket (2 MB max; PNG, JPEG, WebP) with user-folder RLS (`<auth.uid()>/...`).
2. `supabase/migrations/20261212000002_seed_public_catalog.sql`
   - Seeds initial baseline public reference records idempotently (`ON CONFLICT DO NOTHING`).
3. `supabase/migrations/20261212000003_align_public_catalog.sql`
   - Adds `journeys.metadata` and upserts the full application catalog (14 `celestial_objects`, 8 `learning_modules`, 3 `journeys`, and 15 `journey_steps`) non-destructively.
4. `supabase/migrations/20261212000004_grant_table_privileges.sql`
   - Grants `USAGE` on `public` and required `SELECT`/`INSERT`/`UPDATE`/`DELETE` privileges to `anon`, `authenticated`, and `service_role` (fixing PostgreSQL `42501` permission denied errors), and backfills missing `profiles`/`user_preferences` rows for existing `auth.users`.

## 3. Auth Redirect URLs
In **Supabase Dashboard → Authentication → URL Configuration**:

- Set **Site URL** to your production origin (`https://<your-production-domain>`).
- Add these **Redirect URLs**:
  - `http://localhost:3000/auth/callback`
  - `http://localhost:3000/auth/reset-password`
  - `https://<your-production-domain>/auth/callback`
  - `https://<your-production-domain>/auth/reset-password`

Signup confirmation redirects through `/auth/callback?next=/settings`, and password recovery redirects through `/auth/callback?next=/auth/reset-password`, which lands on `/auth/reset-password`. If your project rejects redirect URLs with query strings during validation, add `https://<your-production-domain>/auth/callback?next=*` (and the localhost equivalent) alongside the entries above. No OAuth providers are configured; ABYSS currently uses email/password authentication. Ensure the Email provider is enabled and confirmation/recovery templates are configured in the dashboard.
