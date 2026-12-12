-- =============================================================================
-- ABYSS Observatory — Table, Schema & Function Privileges for Supabase Roles
-- Fixes PostgreSQL 42501 ("permission denied for table ...") when tables are
-- created without automatic anon / authenticated role grants.
-- Non-destructive & idempotent.
-- =============================================================================

GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;

-- Public read-only catalog tables (protected by RLS SELECT policies)
GRANT SELECT ON TABLE
  public.celestial_objects,
  public.learning_modules,
  public.journeys,
  public.journey_steps
TO anon, authenticated;

-- User-owned tables (row ownership strictly enforced by RLS auth.uid() policies)
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE
  public.profiles,
  public.user_preferences,
  public.journey_sessions,
  public.quiz_attempts,
  public.user_progress,
  public.chat_sessions,
  public.chat_messages
TO authenticated;

-- Sequence & trigger function permissions
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.set_updated_at() TO authenticated, service_role;

-- Ensure service_role retains full server-side administration access
GRANT ALL ON ALL TABLES IN SCHEMA public TO service_role;
GRANT ALL ON ALL FUNCTIONS IN SCHEMA public TO service_role;

-- Idempotently backfill profiles & user_preferences for any existing auth.users
INSERT INTO public.profiles (id, display_name)
SELECT
  u.id,
  left(
    coalesce(
      nullif(trim(u.raw_user_meta_data ->> 'display_name'), ''),
      nullif(trim(u.raw_user_meta_data ->> 'full_name'), ''),
      ''
    ),
    60
  )
FROM auth.users u
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.user_preferences (user_id)
SELECT u.id
FROM auth.users u
ON CONFLICT (user_id) DO NOTHING;
