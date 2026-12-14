-- ============================================================================
-- CineVault 2.0 — Milestone 7: Community Reviews & Ratings Schema + RLS
-- Scope: User written reviews & 1-10 ratings per TMDB title, public read access,
--        strict owner-only mutations, and privacy-safe reviewer profile lookup.
-- NOTE: Keeps M5 public.profiles RLS untouched; never exposes emails/private data.
-- ============================================================================

-- 1. Reviews table
CREATE TABLE IF NOT EXISTS public.reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users (id) ON DELETE CASCADE,
  tmdb_id integer NOT NULL
    CONSTRAINT reviews_tmdb_id_positive CHECK (tmdb_id > 0),
  media_type text NOT NULL
    CONSTRAINT reviews_media_type_valid CHECK (media_type IN ('movie', 'tv')),
  rating smallint NOT NULL
    CONSTRAINT reviews_rating_range CHECK (rating BETWEEN 1 AND 10),
  title text NULL
    CONSTRAINT reviews_title_length CHECK (
      title IS NULL OR char_length(btrim(title)) BETWEEN 1 AND 120
    ),
  body text NOT NULL
    CONSTRAINT reviews_body_length CHECK (
      char_length(btrim(body)) BETWEEN 10 AND 2000
    ),
  contains_spoilers boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT reviews_user_media_unique UNIQUE (user_id, tmdb_id, media_type)
);

-- 2. Indexes for title feed sorting and per-user lookup
CREATE INDEX IF NOT EXISTS idx_reviews_media_created_at
  ON public.reviews (tmdb_id, media_type, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_reviews_media_rating
  ON public.reviews (tmdb_id, media_type, rating DESC, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_reviews_user_created_at
  ON public.reviews (user_id, created_at DESC);

-- 3. Input normalization & immutable-column protection triggers (empty search_path)
CREATE OR REPLACE FUNCTION public.handle_reviews_before_insert()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  NEW.title := NULLIF(btrim(COALESCE(NEW.title, '')), '');
  NEW.body := btrim(NEW.body);
  NEW.created_at := now();
  NEW.updated_at := now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_reviews_before_insert ON public.reviews;
CREATE TRIGGER on_reviews_before_insert
  BEFORE INSERT ON public.reviews
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_reviews_before_insert();

CREATE OR REPLACE FUNCTION public.handle_reviews_before_update()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  NEW.id := OLD.id;
  NEW.user_id := OLD.user_id;
  NEW.tmdb_id := OLD.tmdb_id;
  NEW.media_type := OLD.media_type;
  NEW.created_at := OLD.created_at;
  NEW.title := NULLIF(btrim(COALESCE(NEW.title, '')), '');
  NEW.body := btrim(NEW.body);
  NEW.updated_at := now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_reviews_before_update ON public.reviews;
CREATE TRIGGER on_reviews_before_update
  BEFORE UPDATE ON public.reviews
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_reviews_before_update();

-- 4. Enable Row Level Security & least-privilege grants
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.reviews FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.reviews TO anon, authenticated;
GRANT INSERT ON public.reviews TO authenticated;
GRANT UPDATE (rating, title, body, contains_spoilers) ON public.reviews TO authenticated;
GRANT DELETE ON public.reviews TO authenticated;

-- 5. RLS Policies — Reviews
DROP POLICY IF EXISTS "Anyone can read community reviews" ON public.reviews;
CREATE POLICY "Anyone can read community reviews"
  ON public.reviews
  FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Authenticated users can publish their own reviews" ON public.reviews;
CREATE POLICY "Authenticated users can publish their own reviews"
  ON public.reviews
  FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users can update their own reviews" ON public.reviews;
CREATE POLICY "Users can update their own reviews"
  ON public.reviews
  FOR UPDATE
  TO authenticated
  USING ((SELECT auth.uid()) = user_id)
  WITH CHECK ((SELECT auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users can delete their own reviews" ON public.reviews;
CREATE POLICY "Users can delete their own reviews"
  ON public.reviews
  FOR DELETE
  TO authenticated
  USING ((SELECT auth.uid()) = user_id);

-- 6. Privacy-safe reviewer profile lookup without weakening public.profiles RLS
CREATE OR REPLACE FUNCTION public.get_reviewer_profiles(p_user_ids uuid[])
RETURNS TABLE (
  id uuid,
  display_name text,
  avatar_url text
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT
    p.id,
    COALESCE(NULLIF(btrim(p.display_name), ''), 'CineVault Member') AS display_name,
    CASE
      WHEN p.avatar_url IS NOT NULL AND p.avatar_url ~* '^https?://' THEN p.avatar_url
      ELSE NULL
    END AS avatar_url
  FROM public.profiles AS p
  WHERE p.id = ANY(COALESCE(p_user_ids, ARRAY[]::uuid[]))
    AND EXISTS (
      SELECT 1
      FROM public.reviews AS r
      WHERE r.user_id = p.id
    );
$$;

REVOKE ALL ON FUNCTION public.get_reviewer_profiles(uuid[]) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_reviewer_profiles(uuid[]) TO anon, authenticated;
