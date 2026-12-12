# ABYSS Supabase Setup Guide

## 1. Environment Variables
Add the following variables to your server environment (never commit real secrets):

```bash
NEXT_PUBLIC_SUPABASE_URL=https://<your-project-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<your-anon-key>
SUPABASE_SERVICE_ROLE_KEY=<your-service-role-key>
```

`SUPABASE_SERVICE_ROLE_KEY` is strictly server-side (`lib/supabase/admin.ts`) and is never exposed to client bundles.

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
In **Supabase Dashboard → Authentication → URL Configuration**, add your application callback URLs:

- `http://localhost:3000/auth/callback`
- `https://<your-production-domain>/auth/callback`
