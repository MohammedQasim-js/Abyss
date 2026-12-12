-- =============================================================================
-- ABYSS Observatory — Initial Relational PostgreSQL Schema & Row Level Security
-- Non-destructive migration (idempotent IF NOT EXISTS / CREATE OR REPLACE)
-- =============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- -----------------------------------------------------------------------------
-- Utility trigger: keep updated_at current on row modifications
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = timezone('utc', now());
  RETURN NEW;
END;
$$;

-- -----------------------------------------------------------------------------
-- 1. profiles (1:1 with auth.users)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name text NOT NULL DEFAULT '' CHECK (char_length(display_name) <= 60),
  avatar_url text,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

DROP TRIGGER IF EXISTS profiles_set_updated_at ON public.profiles;
CREATE TRIGGER profiles_set_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 2. user_preferences (1:1 with auth.users)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.user_preferences (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  preferred_difficulty text NOT NULL DEFAULT 'Intermediate'
    CHECK (preferred_difficulty IN ('Beginner', 'Intermediate', 'Advanced')),
  preferred_theme text NOT NULL DEFAULT 'abyss-dark'
    CHECK (preferred_theme IN ('abyss-dark', 'midnight-indigo')),
  distance_unit text NOT NULL DEFAULT 'astronomical'
    CHECK (distance_unit IN ('astronomical', 'metric')),
  sidebar_collapsed boolean NOT NULL DEFAULT false,
  reduced_motion boolean NOT NULL DEFAULT false,
  show_citations boolean NOT NULL DEFAULT true,
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

DROP TRIGGER IF EXISTS user_preferences_set_updated_at ON public.user_preferences;
CREATE TRIGGER user_preferences_set_updated_at
  BEFORE UPDATE ON public.user_preferences
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- -----------------------------------------------------------------------------
-- Auto-bootstrap profile & preferences rows when a new auth user signs up
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  initial_name text;
BEGIN
  initial_name := left(
    coalesce(
      nullif(trim(NEW.raw_user_meta_data ->> 'display_name'), ''),
      nullif(trim(NEW.raw_user_meta_data ->> 'full_name'), ''),
      ''
    ),
    60
  );

  INSERT INTO public.profiles (id, display_name)
  VALUES (NEW.id, initial_name)
  ON CONFLICT (id) DO NOTHING;

  INSERT INTO public.user_preferences (user_id)
  VALUES (NEW.id)
  ON CONFLICT (user_id) DO NOTHING;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- -----------------------------------------------------------------------------
-- 3. celestial_objects (public read-only reference catalog)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.celestial_objects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  name text NOT NULL,
  category text NOT NULL,
  description text NOT NULL,
  scientific_data jsonb NOT NULL DEFAULT '{}'::jsonb,
  image_url text,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS idx_celestial_objects_category
  ON public.celestial_objects (category);

-- -----------------------------------------------------------------------------
-- 4. learning_modules (public read-only reference catalog)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.learning_modules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  title text NOT NULL,
  description text NOT NULL,
  difficulty text NOT NULL CHECK (difficulty IN ('Beginner', 'Intermediate', 'Advanced')),
  content jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS idx_learning_modules_difficulty
  ON public.learning_modules (difficulty);

-- -----------------------------------------------------------------------------
-- 5. journeys (public read-only reference catalog)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.journeys (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  title text NOT NULL,
  description text NOT NULL,
  difficulty text NOT NULL CHECK (difficulty IN ('Beginner', 'Intermediate', 'Advanced')),
  estimated_duration text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

-- -----------------------------------------------------------------------------
-- 6. journey_steps (ordered steps belonging to a journey)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.journey_steps (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  journey_id uuid NOT NULL REFERENCES public.journeys(id) ON DELETE CASCADE,
  title text NOT NULL,
  content jsonb NOT NULL DEFAULT '{}'::jsonb,
  sequence_number integer NOT NULL CHECK (sequence_number >= 1),
  UNIQUE (journey_id, sequence_number)
);

CREATE INDEX IF NOT EXISTS idx_journey_steps_journey_seq
  ON public.journey_steps (journey_id, sequence_number);

-- -----------------------------------------------------------------------------
-- 7. journey_sessions (per-user journey resume & completion tracking)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.journey_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  journey_id text NOT NULL,
  current_step integer NOT NULL DEFAULT 0 CHECK (current_step >= 0),
  completed boolean NOT NULL DEFAULT false,
  paused boolean NOT NULL DEFAULT false,
  completed_chapter_ids text[] NOT NULL DEFAULT '{}'::text[],
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  UNIQUE (user_id, journey_id)
);

CREATE INDEX IF NOT EXISTS idx_journey_sessions_user
  ON public.journey_sessions (user_id, updated_at DESC);

DROP TRIGGER IF EXISTS journey_sessions_set_updated_at ON public.journey_sessions;
CREATE TRIGGER journey_sessions_set_updated_at
  BEFORE UPDATE ON public.journey_sessions
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 8. quiz_attempts (per-user quiz submission history)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.quiz_attempts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  quiz_id text NOT NULL,
  quiz_kind text NOT NULL DEFAULT 'lesson' CHECK (quiz_kind IN ('lesson', 'journey')),
  quiz_title text NOT NULL DEFAULT '',
  score integer NOT NULL CHECK (score >= 0),
  total_questions integer NOT NULL CHECK (total_questions >= 1),
  client_attempt_id text,
  completed_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  UNIQUE (user_id, client_attempt_id)
);

CREATE INDEX IF NOT EXISTS idx_quiz_attempts_user_completed
  ON public.quiz_attempts (user_id, completed_at DESC);

-- -----------------------------------------------------------------------------
-- 9. user_progress (per-user learning activity, lessons, objects, bookmarks)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.user_progress (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  completed_lesson_ids text[] NOT NULL DEFAULT '{}'::text[],
  recently_viewed_lesson_ids text[] NOT NULL DEFAULT '{}'::text[],
  explored_object_ids text[] NOT NULL DEFAULT '{}'::text[],
  bookmarked_object_ids text[] NOT NULL DEFAULT '{}'::text[],
  completed_chapter_ids text[] NOT NULL DEFAULT '{}'::text[],
  simulations_run_count integer NOT NULL DEFAULT 0 CHECK (simulations_run_count >= 0),
  last_active_module text NOT NULL DEFAULT 'explorer',
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

DROP TRIGGER IF EXISTS user_progress_set_updated_at ON public.user_progress;
CREATE TRIGGER user_progress_set_updated_at
  BEFORE UPDATE ON public.user_progress
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 10. chat_sessions (per-user saved Abyss AI companion threads)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.chat_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title text NOT NULL DEFAULT 'Observatory Chat' CHECK (char_length(title) <= 160),
  context_module text NOT NULL DEFAULT 'explorer',
  context_slug text,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS idx_chat_sessions_user_updated
  ON public.chat_sessions (user_id, updated_at DESC);

DROP TRIGGER IF EXISTS chat_sessions_set_updated_at ON public.chat_sessions;
CREATE TRIGGER chat_sessions_set_updated_at
  BEFORE UPDATE ON public.chat_sessions
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 11. chat_messages (messages within a user's chat_session)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.chat_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id uuid NOT NULL REFERENCES public.chat_sessions(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role text NOT NULL CHECK (role IN ('user', 'assistant')),
  content text NOT NULL CHECK (char_length(content) <= 12000),
  context_title text,
  model text,
  is_demo boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS idx_chat_messages_session_created
  ON public.chat_messages (session_id, created_at ASC);

-- =============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- =============================================================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.celestial_objects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.learning_modules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.journeys ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.journey_steps ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.journey_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quiz_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chat_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chat_messages ENABLE ROW LEVEL SECURITY;

-- Public catalog tables: read-only for anon and authenticated users
DROP POLICY IF EXISTS "celestial_objects_public_read" ON public.celestial_objects;
CREATE POLICY "celestial_objects_public_read"
  ON public.celestial_objects FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "learning_modules_public_read" ON public.learning_modules;
CREATE POLICY "learning_modules_public_read"
  ON public.learning_modules FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "journeys_public_read" ON public.journeys;
CREATE POLICY "journeys_public_read"
  ON public.journeys FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "journey_steps_public_read" ON public.journey_steps;
CREATE POLICY "journey_steps_public_read"
  ON public.journey_steps FOR SELECT
  TO anon, authenticated
  USING (true);

-- profiles: owner-only SELECT / INSERT / UPDATE / DELETE
DROP POLICY IF EXISTS "profiles_owner_select" ON public.profiles;
CREATE POLICY "profiles_owner_select"
  ON public.profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

DROP POLICY IF EXISTS "profiles_owner_insert" ON public.profiles;
CREATE POLICY "profiles_owner_insert"
  ON public.profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "profiles_owner_update" ON public.profiles;
CREATE POLICY "profiles_owner_update"
  ON public.profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "profiles_owner_delete" ON public.profiles;
CREATE POLICY "profiles_owner_delete"
  ON public.profiles FOR DELETE
  TO authenticated
  USING (auth.uid() = id);

-- user_preferences: owner-only
DROP POLICY IF EXISTS "user_preferences_owner_all" ON public.user_preferences;
CREATE POLICY "user_preferences_owner_all"
  ON public.user_preferences FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- journey_sessions: owner-only
DROP POLICY IF EXISTS "journey_sessions_owner_all" ON public.journey_sessions;
CREATE POLICY "journey_sessions_owner_all"
  ON public.journey_sessions FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- quiz_attempts: owner-only
DROP POLICY IF EXISTS "quiz_attempts_owner_all" ON public.quiz_attempts;
CREATE POLICY "quiz_attempts_owner_all"
  ON public.quiz_attempts FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- user_progress: owner-only
DROP POLICY IF EXISTS "user_progress_owner_all" ON public.user_progress;
CREATE POLICY "user_progress_owner_all"
  ON public.user_progress FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- chat_sessions: owner-only
DROP POLICY IF EXISTS "chat_sessions_owner_all" ON public.chat_sessions;
CREATE POLICY "chat_sessions_owner_all"
  ON public.chat_sessions FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- chat_messages: owner-only AND must belong to a session owned by auth.uid()
DROP POLICY IF EXISTS "chat_messages_owner_all" ON public.chat_messages;
CREATE POLICY "chat_messages_owner_all"
  ON public.chat_messages FOR ALL
  TO authenticated
  USING (
    auth.uid() = user_id
    AND EXISTS (
      SELECT 1 FROM public.chat_sessions cs
      WHERE cs.id = chat_messages.session_id
        AND cs.user_id = auth.uid()
    )
  )
  WITH CHECK (
    auth.uid() = user_id
    AND EXISTS (
      SELECT 1 FROM public.chat_sessions cs
      WHERE cs.id = chat_messages.session_id
        AND cs.user_id = auth.uid()
    )
  );

-- =============================================================================
-- SUPABASE STORAGE: avatars bucket (public read, owner-scoped folder write)
-- =============================================================================
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'avatars',
  'avatars',
  true,
  2097152,
  ARRAY['image/png', 'image/jpeg', 'image/webp']
)
ON CONFLICT (id) DO UPDATE
SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

DROP POLICY IF EXISTS "avatars_public_read" ON storage.objects;
CREATE POLICY "avatars_public_read"
  ON storage.objects FOR SELECT
  TO anon, authenticated
  USING (bucket_id = 'avatars');

DROP POLICY IF EXISTS "avatars_owner_insert" ON storage.objects;
CREATE POLICY "avatars_owner_insert"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'avatars'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

DROP POLICY IF EXISTS "avatars_owner_update" ON storage.objects;
CREATE POLICY "avatars_owner_update"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'avatars'
    AND (storage.foldername(name))[1] = auth.uid()::text
  )
  WITH CHECK (
    bucket_id = 'avatars'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

DROP POLICY IF EXISTS "avatars_owner_delete" ON storage.objects;
CREATE POLICY "avatars_owner_delete"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'avatars'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );
