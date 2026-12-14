# CineVault 2.0 — Milestone 6 Architecture Specification
## Personal Watchlist, Favorites & Enhanced Profile Management

**Status:** Implemented on `feat/m2-discovery`

**Scope:** Supabase PostgreSQL schema & Row Level Security for `public.watchlist` and `public.favorites`, reusable persistence services, shared React Query synchronization hooks, protected `/watchlist` and `/favorites` pages, synchronized Movie/TV card & hero actions, Navbar navigation, and enhanced Profile editing (`Save` / `Cancel` / Vault shortcuts).

---

## 1. Architecture Overview

Milestone 6 replaces the local React state Vault placeholders from earlier milestones with persistent Supabase storage scoped per authenticated user via PostgreSQL Row Level Security (RLS), while keeping all TMDB media metadata strictly hydrated on the client through the existing TanStack React Query cache.

- Unauthenticated visitors browse all M2–M4 public routes (`/`, `/movie/:id`, `/tv/:id`, `Ctrl+K` / `Cmd+K` search) without interruption.
- Clicking Watchlist or Favorites actions while signed out redirects cleanly to `/login` with `location.state.from` and a clear contextual prompt; visiting `/watchlist`, `/favorites`, or `/profile` directly while signed out redirects via `<ProtectedRoute>`.
- Community Verdicts remain on the client-side Zustand prototype (`src/stores/verdict-store.ts`) as scoped for future milestones.

---

## 2. Database Schema & Manual Migration Guide

### 2.1 Migration File
[`supabase/migrations/20261214000001_create_watchlist_and_favorites.sql`](../supabase/migrations/20261214000001_create_watchlist_and_favorites.sql)

Both tables intentionally store **minimal canonical references only** (`tmdb_id` + `media_type`) and avoid duplicating mutable TMDB metadata (`title`, `poster_path`, `vote_average`) inside PostgreSQL.

| Table | Columns | Constraints & Indexes |
| :--- | :--- | :--- |
| `public.watchlist` | `id uuid` (PK, `gen_random_uuid()`), `user_id uuid` (`REFERENCES auth.users(id) ON DELETE CASCADE`), `tmdb_id integer`, `media_type text`, `created_at timestamptz` | `CHECK (tmdb_id > 0)`, `CHECK (media_type IN ('movie', 'tv'))`, `UNIQUE (user_id, tmdb_id, media_type)`, index `idx_watchlist_user_created_at (user_id, created_at DESC)` |
| `public.favorites` | `id uuid` (PK, `gen_random_uuid()`), `user_id uuid` (`REFERENCES auth.users(id) ON DELETE CASCADE`), `tmdb_id integer`, `media_type text`, `created_at timestamptz` | `CHECK (tmdb_id > 0)`, `CHECK (media_type IN ('movie', 'tv'))`, `UNIQUE (user_id, tmdb_id, media_type)`, index `idx_favorites_user_created_at (user_id, created_at DESC)` |

### 2.2 Least-Privilege Grants & Row Level Security (RLS)
- RLS enabled on both `public.watchlist` and `public.favorites`.
- Privileges: `REVOKE ALL` from `PUBLIC, anon, authenticated`; only `SELECT, INSERT, DELETE` granted to `authenticated` (no `UPDATE` grant required for toggle membership).
- Policies on both tables enforce strict per-user ownership:
  - `SELECT` (`TO authenticated`): `USING ((SELECT auth.uid()) = user_id)`
  - `INSERT` (`TO authenticated`): `WITH CHECK ((SELECT auth.uid()) = user_id)`
  - `DELETE` (`TO authenticated`): `USING ((SELECT auth.uid()) = user_id)`
- Anonymous and cross-user reads/writes are blocked at the database layer.

### 2.3 Manual Execution Steps in Supabase
> **Note:** Migration files are version-controlled in Git and must be explicitly reviewed and applied to your live Supabase project before using persisted Watchlist/Favorites against live auth.

1. Open your Supabase Project Dashboard -> **SQL Editor**.
2. Open [`supabase/migrations/20261214000001_create_watchlist_and_favorites.sql`](../supabase/migrations/20261214000001_create_watchlist_and_favorites.sql) and review the SQL statements.
3. Paste the SQL into the editor and run it once (or apply via Supabase CLI `supabase db push` when linked).
4. Confirm in **Database -> Tables** that `public.watchlist` and `public.favorites` exist with **RLS enabled** and three policies (`SELECT`, `INSERT`, `DELETE`) on each table.

---

## 3. Supabase Services & React Query Synchronization

### 3.1 Services (`src/services/supabase/`)
- [`src/types/vault.ts`](../src/types/vault.ts): `VaultCollectionType`, `SavedMediaRecord`, `SavedMediaInput`.
- [`src/services/supabase/saved-media.ts`](../src/services/supabase/saved-media.ts): Shared helper backing `watchlist` and `favorites`:
  - `fetchSavedMediaItems(table, userId)` — ordered reverse-chronologically by `created_at DESC`.
  - `addSavedMediaItem(table, userId, item)` — validates positive integer `tmdbId` and `'movie' | 'tv'`, inserts row cleanly without needing an `UPDATE` RLS policy, and recovers PostgreSQL unique constraint `23505` duplicate inserts idempotently by reading back the existing user-owned record.
  - `removeSavedMediaItem(table, userId, item)` — deletes matching `(user_id, tmdb_id, media_type)` row.
  - Surfaces clear actionable guidance if `PGRST205` / `42P01` indicates the M6 SQL migration has not been applied yet, or `42501` indicates RLS denial.
- [`src/services/supabase/watchlist.ts`](../src/services/supabase/watchlist.ts): `fetchWatchlist`, `addToWatchlist`, `removeFromWatchlist`.
- [`src/services/supabase/favorites.ts`](../src/services/supabase/favorites.ts): `fetchFavorites`, `addToFavorites`, `removeFromFavorites`.

### 3.2 React Query Hooks (`src/hooks/useVault.ts`, `src/hooks/useMediaDetails.ts`)
- **Query Keys (`vaultQueryKeys`):**
  - `['supabase', 'vault', 'watchlist', userId]`
  - `['supabase', 'vault', 'favorites', userId]`
- **Hooks:**
  - `useWatchlist()` / `useFavorites()` — fetches per-user collection (`staleTime: 2m`, disabled cleanly for guests) and returns an $O(1)$ `hasItem(tmdbId, mediaType)` lookup helper.
  - `useWatchlistMutations()` / `useFavoriteMutations()` — deduplicates cached inserts (`addItem`), deletes cleanly (`removeItem`), toggles membership (`toggleItem`), updates query data immediately, and calls `queryClient.invalidateQueries({ queryKey })` so discovery cards, hero sections, `/watchlist`, `/favorites`, and `/profile` stay synchronized.
  - `useMediaVaultStatus(tmdbId, mediaType)` — combined hook used across `MovieCard`, `CinematicHero`, and `MediaDetailHero`.
  - `useSavedMediaDetails(records)` — reuses shared [`fetchDetailedMediaItem`](../src/hooks/useMediaDetails.ts) and query key `['tmdb', mediaType, id, 'details', isMock]` via `useQueries` to hydrate posters, titles, years, genres, and TMDB ratings cleanly with zero redundant TMDB requests.
  - `useSafeQueryClient()` safely falls back when isolated components render without an ancestor `<QueryClientProvider>`.

---

## 4. UI Components & Protected Routes

- [`src/components/vault/SavedCollectionPage.tsx`](../src/components/vault/SavedCollectionPage.tsx): Shared editorial page backing both collections (`All` / `Movies` / `Series` filter tabs, skeleton loading cards, empty state with Discovery CTA, Supabase error + Retry recovery, TMDB detail hydration + per-card TMDB retry fallback, cross-collection quick toggle, and `Remove` action with status banner).
- [`src/components/vault/WatchlistPage.tsx`](../src/components/vault/WatchlistPage.tsx): Protected at `/watchlist`.
- [`src/components/vault/FavoritesPage.tsx`](../src/components/vault/FavoritesPage.tsx): Protected at `/favorites`.
- [`src/components/home/MovieCard.tsx`](../src/components/home/MovieCard.tsx): Non-nested `Heart` (Favorites) and `Bookmark` (Watchlist) buttons outside card `<Link>`s, synchronized via `useMediaVaultStatus` with guest `/login` redirect.
- [`src/components/home/CinematicHero.tsx`](../src/components/home/CinematicHero.tsx) & [`src/components/details/MediaDetailHero.tsx`](../src/components/details/MediaDetailHero.tsx): Real Supabase-backed `ADD TO WATCHLIST` and `ADD TO FAVORITES` / `FAVORITE` buttons with status feedback and guest `/login` redirect.
- [`src/components/home/WatchlistTeaser.tsx`](../src/components/home/WatchlistTeaser.tsx): Links signed-in members directly to `/watchlist` and `/favorites`, and guests to `/login`.
- [`src/components/auth/ProfilePage.tsx`](../src/components/auth/ProfilePage.tsx): Preserves M5 authentication & `public.profiles` updates while adding `hasUnsavedChanges` tracking, an explicit **Cancel** revert button, broken avatar preview feedback, and **My Watchlist** / **My Favorites** quick shortcuts with live counts.
- [`src/components/layout/Navbar.tsx`](../src/components/layout/Navbar.tsx): Adds authenticated **Watchlist** (`/watchlist`) and **Favorites** (`/favorites`) links in desktop utility bar and mobile drawer without breaking M4 Omni-Search or responsive breakpoints.
