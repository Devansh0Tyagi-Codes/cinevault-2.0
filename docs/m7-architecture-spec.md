# CineVault 2.0 — Milestone 7 Architecture Specification
## Community Reviews & Ratings

**Status:** Implemented on `feat/m7-community-reviews` (SQL migration pending user review & production execution approval)

**Scope:** PostgreSQL `public.reviews` schema with constraints, normalization triggers, strict RLS, privacy-safe `get_reviewer_profiles` lookup RPC, Supabase review services, TanStack React Query synchronization, Detail Page `ReviewsSection`, Review CRUD Composer (`ReviewForm`), owner-scoped `ReviewCard` controls, Spoiler Reveal Guard, Sorting & Rating Filters.

---

## 1. Architecture Overview

Milestone 7 brings persistent community reviews and 1–10 member ratings directly into Movie (`/movie/:id`) and TV Series (`/tv/:id`) detail views while preserving all M0–M6 capabilities—including existing M2.5 short sentiment tags (**The Community Verdict** via `VerdictModal` and `VerdictBadge`).

- **Public Readability:** Guests and signed-in members can read community ratings, histograms, and reviews on title detail pages without seeing private emails or account metadata.
- **Authenticated CRUD & Duplicate Protection:** Publishing, editing, or deleting a review requires an active Supabase session; guests attempting to write a review are redirected to `/login` with `location.state.from` return navigation. Each authenticated member may publish at most **one** review per `(tmdb_id, media_type)` title.

---

## 2. Database Schema & Security Design (`supabase/migrations/20261214000002_create_reviews.sql`)

### 2.1 Table: `public.reviews`

| Column | Type | Constraints / Default |
| :--- | :--- | :--- |
| `id` | `uuid` | `PRIMARY KEY DEFAULT gen_random_uuid()` |
| `user_id` | `uuid` | `NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE` |
| `tmdb_id` | `integer` | `NOT NULL CHECK (tmdb_id > 0)` |
| `media_type` | `text` | `NOT NULL CHECK (media_type IN ('movie', 'tv'))` |
| `rating` | `smallint` | `NOT NULL CHECK (rating BETWEEN 1 AND 10)` |
| `title` | `text` | Nullable; `title IS NULL OR char_length(btrim(title)) BETWEEN 1 AND 120` |
| `body` | `text` | `NOT NULL CHECK (char_length(btrim(body)) BETWEEN 10 AND 2000)` |
| `contains_spoilers` | `boolean` | `NOT NULL DEFAULT false` |
| `created_at` | `timestamptz` | `NOT NULL DEFAULT now()` |
| `updated_at` | `timestamptz` | `NOT NULL DEFAULT now()` |

- **Unique Constraint:** `CONSTRAINT reviews_user_media_unique UNIQUE (user_id, tmdb_id, media_type)` enforces one review per user per TMDB title.
- **Indexes:**
  - `idx_reviews_media_created_at (tmdb_id, media_type, created_at DESC)`
  - `idx_reviews_media_rating (tmdb_id, media_type, rating DESC, created_at DESC)`
  - `idx_reviews_user_created_at (user_id, created_at DESC)`
- **Triggers (`SET search_path = ''`):**
  - `on_reviews_before_insert` (`handle_reviews_before_insert`) trims `body`, turns blank `title` to `NULL`, and enforces server timestamps (`created_at := now()`, `updated_at := now()`).
  - `on_reviews_before_update` (`handle_reviews_before_update`) locks `id`, `user_id`, `tmdb_id`, `media_type`, and `created_at` against tampering while trimming text and updating `updated_at := now()`.

### 2.2 Least-Privilege Grants & Row Level Security (RLS)
- `ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;`
- `REVOKE ALL ON public.reviews FROM PUBLIC, anon, authenticated;`
- `GRANT SELECT ON public.reviews TO anon, authenticated;`
- `GRANT INSERT ON public.reviews TO authenticated;`
- `GRANT UPDATE (rating, title, body, contains_spoilers) ON public.reviews TO authenticated;`
- `GRANT DELETE ON public.reviews TO authenticated;`
- Policies:
  - **Read reviews:** `FOR SELECT TO anon, authenticated USING (true)`
  - **Insert own review:** `FOR INSERT TO authenticated WITH CHECK ((SELECT auth.uid()) = user_id)`
  - **Update own review:** `FOR UPDATE TO authenticated USING ((SELECT auth.uid()) = user_id) WITH CHECK ((SELECT auth.uid()) = user_id)`
  - **Delete own review:** `FOR DELETE TO authenticated USING ((SELECT auth.uid()) = user_id)`

### 2.3 Privacy-Safe Reviewer Display Lookup (`public.get_reviewer_profiles`)
Milestone 5 locked `public.profiles` strictly to `(SELECT auth.uid()) = id`. Rather than opening `public.profiles` to anonymous table reads or copying PII into `public.reviews`, M7 exposes a narrow read-only lookup RPC:
- Signature: `public.get_reviewer_profiles(p_user_ids uuid[]) RETURNS TABLE (id uuid, display_name text, avatar_url text)`
- Configured `STABLE SECURITY DEFINER SET search_path = ''`, granted `EXECUTE` to `anon, authenticated`.
- Returns **only** `display_name` (safe default `'CineVault Member'`) and validated `http(s)://` `avatar_url`, and strictly filters `EXISTS (SELECT 1 FROM public.reviews r WHERE r.user_id = p.id)` so non-reviewers' profiles cannot be queried.

---

## 3. Services, Hooks & UI Architecture

- [`src/types/review.ts`](../src/types/review.ts): TypeScript contracts (`MediaReview`, `ReviewAggregateStats`, `ReviewSortOption`, `ReviewRatingFilter`, CRUD inputs).
- [`src/services/supabase/reviews.ts`](../src/services/supabase/reviews.ts): `validateReviewInput`, `computeReviewAggregate`, `sortAndFilterReviews`, `fetchTitleReviews`, `createReview`, `updateReview`, and `deleteReview` (surfacing clear guidance for `23505` duplicates, `42501` RLS errors, and unapplied `PGRST205`/`42P01` migrations).
- [`src/hooks/useReviews.ts`](../src/hooks/useReviews.ts): `useTitleReviews(tmdbId, mediaType)` and `useReviewMutations(tmdbId, mediaType)` keyed under `['supabase', 'reviews', mediaType, tmdbId]`.
- [`src/components/reviews/ReviewsSection.tsx`](../src/components/reviews/ReviewsSection.tsx): Integrated below `WhereToWatch` on [`MediaDetailPage.tsx`](../src/components/details/MediaDetailPage.tsx); renders member score, 10-point rating distribution, rating bucket counts, **Filter** pills (`All`, `Positive`, `Mixed`, `Critical`), **Sort** tabs (`Newest`, `Highest Rated`, `Lowest Rated`), loading/empty/error recovery, and review composer toggle.
- [`src/components/reviews/ReviewForm.tsx`](../src/components/reviews/ReviewForm.tsx): Accessible 1–10 rating selector, optional headline (`<= 120` chars), validated body (`10–2000` chars), spoiler toggle, Save/Cancel controls.
- [`src/components/reviews/ReviewCard.tsx`](../src/components/reviews/ReviewCard.tsx): Displays reviewer badge, `(Edited)` indicator, interactive **Spoiler Warning / Reveal Spoiler / Hide Spoiler** guard, and owner-only **Edit** & **Delete** confirmation actions.
