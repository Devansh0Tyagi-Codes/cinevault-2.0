-- ============================================================================
-- CineVault 2.0 — Milestone 5: Profiles Schema, Auth Trigger & Row Level Security
-- Scope: Foundational user profile table linked to auth.users.
-- NOTE: Watchlist, favorites, reviews, ratings, and collections belong to M6+.
-- ============================================================================

-- 1. Create foundational profiles table
CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users (id) ON DELETE CASCADE,
  display_name text NOT NULL
    CONSTRAINT profiles_display_name_length CHECK (
      char_length(btrim(display_name)) BETWEEN 1 AND 80
    ),
  avatar_url text NULL
    CONSTRAINT profiles_avatar_url_protocol CHECK (
      avatar_url IS NULL
      OR (
        char_length(avatar_url) <= 2048
        AND avatar_url ~* '^https?://'
      )
    ),
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

-- 2. Supporting indexes
CREATE INDEX IF NOT EXISTS idx_profiles_display_name_lower
  ON public.profiles (lower(display_name));

CREATE INDEX IF NOT EXISTS idx_profiles_created_at
  ON public.profiles (created_at DESC);

-- 3. Automatic updated_at maintenance trigger (safe empty search_path)
CREATE OR REPLACE FUNCTION public.handle_profiles_before_update()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  NEW.id := OLD.id;
  NEW.created_at := OLD.created_at;
  NEW.display_name := btrim(NEW.display_name);
  NEW.avatar_url := NULLIF(btrim(COALESCE(NEW.avatar_url, '')), '');
  NEW.updated_at := timezone('utc', now());
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_profiles_before_update ON public.profiles;
CREATE TRIGGER on_profiles_before_update
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_profiles_before_update();

-- 4. Automatic profile provisioning when a new user registers in auth.users
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_display_name text;
  v_avatar_url text;
BEGIN
  v_display_name := COALESCE(
    NULLIF(btrim(NEW.raw_user_meta_data ->> 'display_name'), ''),
    NULLIF(btrim(NEW.raw_user_meta_data ->> 'full_name'), ''),
    NULLIF(btrim(split_part(COALESCE(NEW.email, ''), '@', 1)), ''),
    'Cinema Member'
  );
  v_display_name := substring(v_display_name FROM 1 FOR 80);

  v_avatar_url := NULLIF(btrim(COALESCE(NEW.raw_user_meta_data ->> 'avatar_url', '')), '');
  IF v_avatar_url IS NOT NULL AND (
    char_length(v_avatar_url) > 2048
    OR v_avatar_url !~* '^https?://'
  ) THEN
    v_avatar_url := NULL;
  END IF;

  INSERT INTO public.profiles (id, display_name, avatar_url)
  VALUES (NEW.id, v_display_name, v_avatar_url)
  ON CONFLICT (id) DO NOTHING;

  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- 5. Row Level Security & Least-Privilege Grants
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.profiles FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.profiles TO authenticated;
GRANT UPDATE (display_name, avatar_url) ON public.profiles TO authenticated;

-- Policy 1: Authenticated users can read only their own profile row
DROP POLICY IF EXISTS "Users can view their own profile" ON public.profiles;
CREATE POLICY "Users can view their own profile"
  ON public.profiles
  FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid()) = id);

-- Policy 2: Authenticated users can update only their own profile row
DROP POLICY IF EXISTS "Users can update their own profile" ON public.profiles;
CREATE POLICY "Users can update their own profile"
  ON public.profiles
  FOR UPDATE
  TO authenticated
  USING ((SELECT auth.uid()) = id)
  WITH CHECK ((SELECT auth.uid()) = id);
