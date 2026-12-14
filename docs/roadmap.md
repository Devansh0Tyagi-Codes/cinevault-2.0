# CineVault 2.0 — Product Roadmap & Milestone Matrix

**Updated:** December 2026

**Product Strategy:** Premium Editorial Movie Discovery, Community Consensus & Release-Tracking Platform  
**Visual Direction:** Premium Blue-Grey Editorial (`#446879` canvas, `#385665` alternate, `#527789` surface, white cards `#FFFFFF`)

---

## 1. Executive Roadmap Overview

```
┌─────────────┬───────────────────────────────────────────┬───────────────┬───────────────────────────────┐
│ Milestone   │ Objective / Capability                    │ Status        │ Target Branch                 │
├─────────────┼───────────────────────────────────────────┼───────────────┼───────────────────────────────┤
│ Milestone 0 │ Foundation, Scaffolding & CI Pipeline     │ COMPLETED     │ `feat/m0-scaffolding`         │
│ Milestone 1 │ Shell & Layout (Editorial Proto)          │ COMPLETED     │ `feat/m1-shell`               │
│ Milestone 2 │ Discovery Feeds & Live TMDB Integration   │ COMPLETED     │ `feat/m2-discovery`           │
│ M2.5        │ Community Verdicts (UI & Local Store)     │ COMPLETED     │ `feat/m2-discovery`           │
│ Milestone 3 │ Media Details, Cast, Trailers & Providers │ COMPLETED     │ `feat/m2-discovery`           │
│ Milestone 4 │ Global Omni-Search & Command Palette      │ COMPLETED     │ `feat/m2-discovery`           │
│ Milestone 5 │ Supabase Authentication & Profiles Schema │ COMPLETED     │ `feat/m2-discovery`           │
│ Milestone 6 │ Watchlist, Favorites & User Profiles      │ COMPLETED     │ `feat/m2-discovery`           │
│ Milestone 7 │ Community Reviews, Ratings & QA           │ COMPLETED     │ `feat/m7-community-reviews`   │
│ Milestone 8 │ Release Radar Engine (Theatrical vs OTT)  │ UPCOMING      │ `feat/m8-release-radar`       │
│ Milestone 9 │ AI Recommendations & Cinematic Curation   │ UPCOMING      │ `feat/m9-ai-recommendations`  │
│ Milestone 10│ PWA, Offline Caching & Production Deploy  │ UPCOMING      │ `feat/m10-prod-deploy`        │
└─────────────┴───────────────────────────────────────────┴───────────────┴───────────────────────────────┘
```

---

## 2. Milestone Alignment & Scope Matrix

### Milestone 0: Scaffolding & Architecture (Completed)
- React 18, Vite 5, TypeScript 5, Tailwind CSS, Lucide icons, Vitest.
- Commit: `34cb935`.

### Milestone 1: Layout Foundations (Completed)
- Shell layout, sticky header, responsive navigation drawer, accessibility skip link, footer.
- Commit: `c35ad13`.

### Milestone 2 & 2.1: Discovery Feeds & Live TMDB Services (Completed)
- Transitioned to **Premium Blue-Grey Editorial** palette (`#446879` canvas, `#385665` alternate, `#527789` surface, white cards).
- Live TMDB v3 API client with exponential backoff and rate-limit handling.
- 9 prioritized homepage discovery sections:
  1. Featured Movie / Cinematic Hero Spotlight
  2. Latest Movie Releases (`/movie/now_playing`)
  3. Coming Soon (`/movie/upcoming`)
  4. Trending Movies (`/trending/movie/week`)
  5. Popular TV Shows (`/tv/popular`)
  6. Top Rated Movies (`/movie/top_rated`)
  7. Release Calendar Radar (Theatrical vs Streaming)
  8. Community Verdicts Showcase (UI Prototype with live consensus recalculation)
  9. Personalized Watchlist Teaser

### Milestone 3: Deep Media Details, Cast & Crew, Dynamic Trailers & Streaming Providers (Completed)
- Full client-side routing via `react-router-dom` v6 (`/`, `/movie/:id`, `/tv/:id`).
- Discovery card navigation linking across all 9 discovery sections.
- Four-section cinematic detail experience:
  1. **Cinematic Media Detail Hero (`MediaDetailHero.tsx`):** Backdrop with blue-grey scrims, 2:3 official poster, runtime or seasons/episodes count, regional certifications (`UA (IN)` or non-deceptive `PG-13 (US)`), TMDB score, tagline, synopsis, Watch Trailer CTA, Save to Vault CTA, and Cast Verdict CTA.
  2. **Dynamic Trailer Player (`TrailerPlayer.tsx`):** Responsive 16:9 single-trailer embed using `youtube-nocookie.com`, no autoplay, prioritizing official YouTube trailers with clean unavailable fallback and external YouTube link.
  3. **Cast & Crew Leadership Carousel (`CastCarousel.tsx`):** Responsive horizontal reel with actor portraits, character roles, initials fallback, and dedicated Director, Writer, Cinematographer, and TV Creator leadership cards.
  4. **Where to Watch (`WhereToWatch.tsx`):** Regional streaming availability defaulting to 🇮🇳 **India (`IN`)** with interactive region switching (`IN`, `US`, `GB`, `CA`, `AU`), categorized into Stream, Rent, and Buy sections with official provider logos, JustWatch deep links, and compliance attribution.

### Milestone 4: Global Omni-Search & Command Palette (Completed)
- Live debounced multi-search across movies and TV shows via TMDB `/search/multi` (`350ms` debounce, skips `< 2`-char queries, React Query caching, `AbortSignal` cancellation).
- Keyboard-driven accessible `CommandPalette` modal (`Ctrl+K` on Windows/Linux, `Cmd+K` on macOS, `Escape`, `ArrowUp`/`ArrowDown`, `Enter`, input-focus guard) wired to `/movie/:id` and `/tv/:id` detail routes and responsive `Navbar` triggers.
- Note: Dedicated Actor and Filmmaker profiles (`/person/:id`) remain scheduled separately; `'person'` search entries are intentionally excluded until `/person/:id` routes exist.

### Milestone 5: Supabase Authentication & User Profiles Foundation (Completed)
- Official `@supabase/supabase-js` client integration (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`) with safe unconfigured-env handling and persistent session restoration.
- Email/password Sign Up, Sign In, Sign Out, Forgot Password, and Reset Password UI routes plus `<ProtectedRoute>` guarding `/profile` with safe destination preservation.
- Version-controlled SQL migration (`supabase/migrations/20261207000001_create_profiles.sql`) provisioning `public.profiles` linked to `auth.users`, `SECURITY DEFINER` signup trigger (`SET search_path = ''`), and strict Row Level Security (`SELECT`/`UPDATE` scoped to `auth.uid() = id`).
- Note: Watchlist, favorites, reviews, ratings, collections, and PostgreSQL verdict persistence remain deferred to Milestone 6+.

### Milestone 6: Personal Watchlist, Favorites & User Profiles (Completed)
- Version-controlled SQL migration (`supabase/migrations/20261214000001_create_watchlist_and_favorites.sql`) provisioning `public.watchlist` and `public.favorites` (`uuid` PKs, composite uniqueness on `(user_id, tmdb_id, media_type)`, reverse-chronological indexes, and strict per-user `SELECT`/`INSERT`/`DELETE` RLS policies; zero redundant TMDB metadata).
- Reusable Supabase collection services (`src/services/supabase/saved-media.ts`, `watchlist.ts`, `favorites.ts`) and React Query cache synchronization hooks (`src/hooks/useVault.ts`, shared `fetchDetailedMediaItem` hydration).
- Protected `/watchlist` and `/favorites` pages with media-type filters, loading/empty/error states, cross-collection quick toggles, synchronized controls on `MovieCard`, `CinematicHero`, `MediaDetailHero`, and authenticated `Navbar` links.
- Enhanced `ProfilePage` with unsaved-changes tracking, explicit **Cancel** revert action, validation feedback, and live Watchlist/Favorites quick links.
- Note: Community Verdicts persistence and rich written reviews/star ratings remain scoped to Milestone 7+.

### Milestone 7: Community Reviews & Ratings (Completed)
- Version-controlled SQL migration (`supabase/migrations/20261214000002_create_reviews.sql`) provisioning `public.reviews` (1–10 rating check, 10–2000 char body length constraint, optional 120-char headline, spoiler flag, 1-review-per-user-per-title uniqueness, normalization & `updated_at` triggers, public `SELECT` + owner-scoped `INSERT`/`UPDATE`/`DELETE` RLS, and `get_reviewer_profiles` RPC preserving M5 `public.profiles` RLS).
- Supabase review services (`src/services/supabase/reviews.ts`) and React Query hooks (`src/hooks/useReviews.ts`) computing live community averages, distribution histograms, and duplicate protection.
- Integrated `ReviewsSection`, `ReviewForm`, and `ReviewCard` into `MediaDetailPage` with sorting (`Newest`, `Highest Rated`, `Lowest Rated`), rating filters (`All`, `Positive`, `Mixed`, `Critical`), interactive spoiler warnings/reveal controls, owner-only Edit/Delete confirmation, and guest `/login` redirects while preserving existing Community Verdicts.
- Spec documented in `docs/m7-architecture-spec.md`.

### Milestone 8: Release Radar Engine (Upcoming)
- Live theatrical release dates vs streaming platform availability.
- Countdown reminders and notifications.

### Milestone 9: AI Movie Recommendations (Upcoming)
- Natural language film discovery grounded in TMDB data.

### Milestone 10: PWA, Offline & Production Deployment (Upcoming)
- Service worker, offline viewing of user watchlist, production launch.
