-- ============================================================================
-- CineVault 2.0 — Milestone 6: Personal Watchlist & Favorites Schema + RLS
-- Scope: Normalized user saved collections linked to auth.users & TMDB IDs.
-- NOTE: No unnecessary TMDB metadata is duplicated inside Supabase tables.
-- ============================================================================

-- 1. Watchlist table
CREATE TABLE IF NOT EXISTS public.watchlist (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users (id) ON DELETE CASCADE,
  tmdb_id integer NOT NULL
    CONSTRAINT watchlist_tmdb_id_positive CHECK (tmdb_id > 0),
  media_type text NOT NULL
    CONSTRAINT watchlist_media_type_valid CHECK (media_type IN ('movie', 'tv')),
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  CONSTRAINT watchlist_user_media_unique UNIQUE (user_id, tmdb_id, media_type)
);

-- Supporting index for reverse-chronological per-user queries
CREATE INDEX IF NOT EXISTS idx_watchlist_user_created_at
  ON public.watchlist (user_id, created_at DESC);

-- 2. Favorites table
CREATE TABLE IF NOT EXISTS public.favorites (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users (id) ON DELETE CASCADE,
  tmdb_id integer NOT NULL
    CONSTRAINT favorites_tmdb_id_positive CHECK (tmdb_id > 0),
  media_type text NOT NULL
    CONSTRAINT favorites_media_type_valid CHECK (media_type IN ('movie', 'tv')),
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  CONSTRAINT favorites_user_media_unique UNIQUE (user_id, tmdb_id, media_type)
);

-- Supporting index for reverse-chronological per-user queries
CREATE INDEX IF NOT EXISTS idx_favorites_user_created_at
  ON public.favorites (user_id, created_at DESC);

-- 3. Enable Row Level Security
ALTER TABLE public.watchlist ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.favorites ENABLE ROW LEVEL SECURITY;

-- 4. Least-privilege table grants (no anon access; no UPDATE required)
REVOKE ALL ON public.watchlist FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, DELETE ON public.watchlist TO authenticated;

REVOKE ALL ON public.favorites FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, DELETE ON public.favorites TO authenticated;

-- 5. RLS Policies — Watchlist (strict user_id = auth.uid())
DROP POLICY IF EXISTS "Users can view their own watchlist" ON public.watchlist;
CREATE POLICY "Users can view their own watchlist"
  ON public.watchlist
  FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users can insert into their own watchlist" ON public.watchlist;
CREATE POLICY "Users can insert into their own watchlist"
  ON public.watchlist
  FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users can delete from their own watchlist" ON public.watchlist;
CREATE POLICY "Users can delete from their own watchlist"
  ON public.watchlist
  FOR DELETE
  TO authenticated
  USING ((SELECT auth.uid()) = user_id);

-- 6. RLS Policies — Favorites (strict user_id = auth.uid())
DROP POLICY IF EXISTS "Users can view their own favorites" ON public.favorites;
CREATE POLICY "Users can view their own favorites"
  ON public.favorites
  FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users can insert into their own favorites" ON public.favorites;
CREATE POLICY "Users can insert into their own favorites"
  ON public.favorites
  FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users can delete from their own favorites" ON public.favorites;
CREATE POLICY "Users can delete from their own favorites"
  ON public.favorites
  FOR DELETE
  TO authenticated
  USING ((SELECT auth.uid()) = user_id);
