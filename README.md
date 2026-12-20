# CineVault 2.0 🎬

> **The Next-Generation Cinematic & Television Discovery Platform**  
> *Engineered with modern full-stack architecture, an Obsidian Studio editorial design system, and real-time regional release intelligence.*

🌐 **Live Production Deployment:** **[https://cinevault-2-0.vercel.app](https://cinevault-2-0.vercel.app)**

---

## 🌟 Product Vision & Visual Direction

CineVault 2.0 is an editorial media discovery platform and personal library application designed for film enthusiasts, series bingers, and cinema purists.

### Visual Direction: Obsidian Studio Editorial
The interface follows a cohesive dark-studio hierarchy built for high contrast and zero visual clutter:
- **Primary Canvas & Surfaces:** `#09090B` pure matte obsidian canvas paired with `#101013` card containers, `#18181B` interactive controls, and neutral `#27272A` dividers.
- **Controlled Cinema Accents:** Cobalt (`#2563EB` / `#3B82F6`) primary actions, Amber (`#F5A623`) rating highlights, and subtle obsidian-cobalt-crimson atmospheric header & footer accents.
- **Classy Borderless Typography:** `Outfit` display headings, `Plus Jakarta Sans` UI copy & clean zero-slash proportional metadata, `Newsreader` italic taglines, and `JetBrains Mono` strictly for keyboard shortcuts (`Ctrl+K`).

---

## 🗺️ Completed Milestones & Architecture

### Milestone 0: Tooling & Scaffolding
- React 18 (`^18.3.1`) + Vite 5 (`^5.4.11`) + Strict TypeScript (`^5.6.3`).
- Tailwind CSS (`^3.4.14`) design system.
- Path aliases (`@/*`), Zustand store architecture, and Vitest test runner.

### Milestone 1: Shell & Navigation Foundations
- Sticky top navigation bar with search shortcut, region indicator, and responsive mobile drawer.
- Universal footer with TMDB and JustWatch data attribution notices.
- Skip link navigation and WCAG 2.1 AA accessibility foundation.

### Milestone 2 & 2.1: Discovery Hub & Live TMDB Integration
- Centralized TMDB v3 API client with exponential backoff, request deduplication, and HTTP 429 rate-limit resilience.
- 9 prioritized discovery sections:
  1. **Cinematic Hero Spotlight** (Dynamic backdrop with subtle gradient scrims and "EXPLORE TITLE" CTA)
  2. **Latest Movie Releases** (`/movie/now_playing`)
  3. **Coming Soon** (`/movie/upcoming`)
  4. **Trending Movies** (`/trending/movie/week`)
  5. **Popular TV Series** (`/tv/popular`)
  6. **Top Rated Movies** (`/movie/top_rated`)
  7. **Release Calendar Radar** (Theatrical vs. Streaming timeline breakdown)
  8. **Community Consensus // The Verdict** (Live consensus bars & interactive modal)
  9. **Personalized Watchlist Teaser** (Vault preview)

### Milestone 3: Deep Media Details, Cast & Crew, Dynamic Trailers & Streaming Providers
- Full SPA client-side routing via `react-router-dom` v6 (`/`, `/movie/:id`, `/tv/:id`).
- Four-section cinematic detail experience:
  1. **Media Detail Hero ([`MediaDetailHero.tsx`](src/components/details/MediaDetailHero.tsx)):** Full-bleed TMDB backdrop with blue-grey scrims, 2:3 official poster, runtime or seasons/episodes count, regional certifications (`UA (IN)` or non-deceptive `PG-13 (US)`), TMDB rating with vote counts, tagline, synopsis, Watch Trailer CTA, Save to Vault CTA, and Cast Verdict CTA.
  2. **Dynamic Motion Picture Trailer Player ([`TrailerPlayer.tsx`](src/components/details/TrailerPlayer.tsx)):** Responsive 16:9 single-trailer YouTube embed container powered by `youtube-nocookie.com`, strictly disabling autoplay, prioritizing official YouTube trailers (falling back to another YouTube trailer if needed while excluding teasers and miscellaneous clips), with an external YouTube link button and clean unavailable fallback state.
  3. **Cast & Crew Leadership Carousel ([`CastCarousel.tsx`](src/components/details/CastCarousel.tsx)):** Responsive horizontal reel with actor portraits, character roles, initials fallback, and dedicated Director, Writer, Cinematographer, and TV Creator leadership cards.
  4. **Where to Watch ([`WhereToWatch.tsx`](src/components/details/WhereToWatch.tsx)):** Regional streaming availability defaulting to 🇮🇳 **India (`IN`)** with interactive region switching (`IN`, `US`, `GB`, `CA`, `AU`), categorized into Stream, Rent, and Buy sections with official provider logos, JustWatch deep links, and compliance attribution.

### Milestone 4: Global Omni-Search & Command Palette
- Platform-aware global search shortcut (`Ctrl+K` on Windows/Linux, `⌘K` on macOS, `Escape` to dismiss) plus responsive [`Navbar`](src/components/layout/Navbar.tsx) triggers across desktop, tablet, and mobile viewports (without hijacking external form inputs).
- Debounced live TMDB `/search/multi` integration ([`useSearch.ts`](src/hooks/useSearch.ts), `350ms` debounce, skips `< 2`-character queries, React Query caching, `AbortSignal` cancellation).
- Accessible ARIA combobox/listbox [`CommandPalette.tsx`](src/components/search/CommandPalette.tsx) displaying poster thumbnails (with SVG fallback), titles, release/first-air years, genres, TMDB ratings, and distinct **Movie** / **TV Show** badges, with keyboard navigation (`ArrowUp`/`ArrowDown`/`Enter`) straight into `/movie/:id` and `/tv/:id`.

### Milestone 5: Supabase Authentication & User Profiles Foundation
- Integrated `@supabase/supabase-js` (`src/services/supabase/`) using public client credentials (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`) with safe missing-configuration handling and persistent session restoration.
- Implemented email/password Sign Up, Sign In, Sign Out, Forgot Password, and Reset Password routes (`/login`, `/signup`, `/forgot-password`, `/reset-password`), plus [`ProtectedRoute`](src/components/auth/ProtectedRoute.tsx) guarding `/profile` with open-redirect-safe destination preservation.
- Added version-controlled SQL migration [`supabase/migrations/20261207000001_create_profiles.sql`](supabase/migrations/20261207000001_create_profiles.sql) creating `public.profiles`, `SECURITY DEFINER` signup trigger (`SET search_path = ''`), `updated_at` protection trigger, and strict least-privilege Row Level Security (`SELECT` and `UPDATE` scoped to `auth.uid() = id`).
- Integrated responsive member profile and sign-in/sign-out controls across [`Navbar.tsx`](src/components/layout/Navbar.tsx) while preserving all M2–M4 public routes and Omni-Search.

### Milestone 6: Personal Watchlist, Favorites & Enhanced Profile Management
- Added version-controlled SQL migration [`supabase/migrations/20261214000001_create_watchlist_and_favorites.sql`](supabase/migrations/20261214000001_create_watchlist_and_favorites.sql) defining minimal `public.watchlist` and `public.favorites` tables (`user_id`, `tmdb_id`, `media_type`, unique composite constraint, reverse-chronological indexes, and strict per-user `SELECT`/`INSERT`/`DELETE` RLS policies without duplicating TMDB metadata).
- Implemented Supabase collection services ([`saved-media.ts`](src/services/supabase/saved-media.ts), [`watchlist.ts`](src/services/supabase/watchlist.ts), [`favorites.ts`](src/services/supabase/favorites.ts)) with duplicate-insert protection and TanStack Query synchronization hooks ([`useVault.ts`](src/hooks/useVault.ts)) hydrating details cleanly from the shared TMDB detail cache.
- Built protected [`/watchlist`](src/components/vault/WatchlistPage.tsx) and [`/favorites`](src/components/vault/FavoritesPage.tsx) routes, wired persistent Bookmark (`Watchlist`) & Heart (`Favorites`) controls across `MovieCard`, `CinematicHero`, `MediaDetailHero`, `WatchlistTeaser`, and authenticated `Navbar` links, and enhanced [`ProfilePage.tsx`](src/components/auth/ProfilePage.tsx) with unsaved-changes detection, **Cancel** revert, and Vault shortcuts.
- Architecture specification documented in [`docs/m6-architecture-spec.md`](docs/m6-architecture-spec.md).

### Milestone 7: Community Reviews & Ratings
- Added version-controlled SQL migration [`supabase/migrations/20261214000002_create_reviews.sql`](supabase/migrations/20261214000002_create_reviews.sql) defining `public.reviews` (1–10 rating check, 10–2000 char body validation, optional 120-char headline, spoiler flag, 1-review-per-title unique constraint, `updated_at` / immutable-column triggers, public `SELECT` + owner-only `INSERT`/`UPDATE`/`DELETE` RLS, and `get_reviewer_profiles` privacy-safe author lookup keeping M5 `public.profiles` RLS intact).
- Implemented Supabase review services ([`reviews.ts`](src/services/supabase/reviews.ts)) and React Query hooks ([`useReviews.ts`](src/hooks/useReviews.ts)) with aggregate scoring, distribution bars, duplicate handling, and owner validation.
- Integrated [`ReviewsSection.tsx`](src/components/reviews/ReviewsSection.tsx), [`ReviewForm.tsx`](src/components/reviews/ReviewForm.tsx), and [`ReviewCard.tsx`](src/components/reviews/ReviewCard.tsx) onto [`MediaDetailPage.tsx`](src/components/details/MediaDetailPage.tsx) with sorting (`Newest`, `Highest Rated`, `Lowest Rated`), rating category filters (`All`, `Positive`, `Mixed`, `Critical`), interactive spoiler warnings/reveal controls, owner-only Edit/Delete confirmation, and guest `/login` redirects while preserving existing Community Verdicts.
- Architecture specification documented in [`docs/m7-architecture-spec.md`](docs/m7-architecture-spec.md).

### Milestone 8 & 9: Obsidian Studio UI/UX Redesign & Vercel Production
- Unified dark Obsidian Studio architecture (`#09090B`) featuring an atmospheric editorial Navbar, 2-zone dual-card Footer, macOS-inspired desktop Floating Dock, and `StudioMarquee` discovery ticker.
- Split Bento Hero, top-2 widescreen trending gallery duo, top-3 podium audience meters, telemetry KPI verdict cards, and borderless metadata typography across Discovery, Detail Hero, Search, Reviews, Vault, and Auth screens.
- Configured [`vercel.json`](vercel.json) SPA fallback rewrites (`/(.*) -> /index.html`) for client-side React Router routes in production on **[https://cinevault-2-0.vercel.app](https://cinevault-2-0.vercel.app)**.

---

## 📡 TMDB API Integration & React Query Architecture

### Supported Endpoints

| Category | Endpoint | Purpose |
| :--- | :--- | :--- |
| **Discovery** | `/movie/now_playing` | Theatrical releases currently in cinemas |
| **Discovery** | `/movie/upcoming` | Confirmed upcoming movie releases |
| **Discovery** | `/trending/movie/week` | Trending movies across the global pulse |
| **Discovery** | `/tv/popular` | High-engagement episodic television series |
| **Discovery** | `/movie/top_rated` | Hall of Fame critically acclaimed titles |
| **Discovery** | `/genre/movie/list` & `/genre/tv/list` | Numerical genre ID to human name mapping |
| **Details** | `/movie/{id}` | Comprehensive movie metadata (budget, runtime, status) |
| **Details** | `/tv/{id}` | Comprehensive TV metadata (seasons, episodes, networks) |
| **Details** | `/movie/{id}/credits` | Cast ensemble and crew leadership for films |
| **Details** | `/tv/{id}/credits` | Cast ensemble and crew leadership for television |
| **Details** | `/movie/{id}/videos` | YouTube official trailers and trailer fallbacks |
| **Details** | `/tv/{id}/videos` | TV series promotional trailers |
| **Details** | `/movie/{id}/watch/providers` | Stream, rent, and buy availability powered by JustWatch |
| **Details** | `/tv/{id}/watch/providers` | Episodic show streaming availability powered by JustWatch |
| **Details** | `/movie/{id}/release_dates` | Theatrical release dates and Indian/US age ratings |
| **Details** | `/tv/{id}/content_ratings` | TV series content ratings (`U/A 16+`, `TV-MA`, etc.) |
| **Search** | `/search/multi` | Live debounced multi-search across movies and TV series |

### React Query Hooks & Caching Strategy

All remote data is fetched and cached via TanStack Query (`@tanstack/react-query`):

| Hook | Query Key | Caching / Stale Time | Behavior |
| :--- | :--- | :--- | :--- |
| `useMediaDetails(id, type)` | `['tmdb', type, id, 'details', isMock]` | 15 minutes | Fetches details and age certification in parallel; maps to `DetailedMediaItem`. |
| `useMediaCredits(id, type)` | `['tmdb', type, id, 'credits', isMock]` | 24 hours | Fetches raw credits; normalizes cast and crew leadership. |
| `useMediaVideos(id, type)` | `['tmdb', type, id, 'videos', isMock]` | 24 hours | Selects single best YouTube trailer (official first, trailer fallback; excludes teasers/clips). |
| `useWatchProviders(id, type, region)` | `['tmdb', type, id, 'watch_providers', region, isMock]` | 1 hour | Dynamically queries country availability (default `IN`); normalizes provider lists. |
| `useMultiSearch(rawQuery)` | `['tmdb', 'search', 'multi', debouncedQuery]` | 5 minutes | Debounces input (`350ms`), skips `< 2` chars, maps Movie & TV results cleanly with `AbortSignal`. |
| `useWatchlist()` / `useFavorites()` | `['supabase', 'vault', type, userId]` | 2 minutes | Queries user-owned saved `(tmdb_id, media_type)` rows under RLS; invalidates synchronously across cards, heroes, and vault pages. |
| `useSavedMediaDetails(records)` | `['tmdb', mediaType, id, 'details', isMock]` | 15 minutes | Reuses shared TMDB detail queries via `useQueries` to hydrate posters, years, genres, and scores. |
| `useTitleReviews(id, type)` | `['supabase', 'reviews', type, id]` | 2 minutes | Queries public title reviews with safe `get_reviewer_profiles` display enrichment and live aggregate scoring. |

### Anti-Deception & Live Error Handling
- **No Silent Mock Substitution:** When a valid API key is present, remote API errors (HTTP 404, 500, network loss) are never silently replaced with mock data. Errors are surfaced directly via `ErrorCard` with explicit retry triggers (`refetch()`).
- **Mock Mode:** When no API key is detected (`hasTMDBKey() === false`), the app operates in an explicit, clearly labeled Demonstration Mode with archival badges.

---

## 🔒 Security & Privacy Standards

- **Secret Protection:** `.env` and `.env.local` are strictly protected in `.gitignore`. Frontend code only reads public `VITE_TMDB_API_KEY`, `VITE_SUPABASE_URL`, and `VITE_SUPABASE_ANON_KEY`; never add `SUPABASE_SERVICE_ROLE_KEY` or other privileged secrets to client code.
- **Database Row Level Security (RLS):** `public.profiles` enables PostgreSQL RLS with `SELECT` and `UPDATE` policies scoped strictly to `(SELECT auth.uid()) = id`, column-level update grants (`display_name`, `avatar_url`), and a `SECURITY DEFINER` signup trigger locked with `SET search_path = ''`. `public.watchlist` and `public.favorites` enforce strict `(SELECT auth.uid()) = user_id` policies for `SELECT`, `INSERT`, and `DELETE`. `public.reviews` permits public `SELECT` on review fields alongside owner-only `INSERT`/`UPDATE`/`DELETE` policies, pairing with a locked `get_reviewer_profiles` lookup so private emails and `public.profiles` RLS remain unexposed.
- **Open-Redirect Protection:** Post-login route restoration validates router `state.from` targets via `getSafeRedirectPath`, rejecting external URLs.
- **Embedded Media:** YouTube iframes use privacy-enhanced `youtube-nocookie.com` with no autoplay parameters.
- **Safe External Links:** All external anchors (`JustWatch`, `YouTube`, `TMDB`) use `target="_blank" rel="noopener noreferrer"`.
- **No Ticket Sales Masquerade:** The platform explicitly states that it is an informational discovery catalog and does not sell cinema tickets or display live theatre seating.

---

## 🚦 Local Development Setup

### 1. Prerequisites
- **Node.js:** v18.0.0 or higher
- **npm:** v9.0.0 or higher
- **Supabase Project** (optional for public TMDB discovery; required for live authentication & profiles)

### 2. Installation
```bash
git clone https://github.com/Devansh0Tyagi-Codes/cinevault-2.0.git
cd cinevault-2.0
npm install
```

### 3. Environment Variables & Supabase Configuration
Copy `.env.example` to `.env.local` and supply your TMDB and Supabase project credentials:
```bash
cp .env.example .env.local
```
Edit `.env.local`:
```env
VITE_TMDB_API_KEY="your_actual_tmdb_api_key_here"
VITE_DEFAULT_REGION="IN"

VITE_SUPABASE_URL="https://your-project-id.supabase.co"
VITE_SUPABASE_ANON_KEY="your_supabase_anon_key_here"
```
Never place a Supabase `service_role` key in `.env.local` under a `VITE_*` prefix. If Supabase credentials are omitted, public discovery pages continue working and auth routes display a clear setup notice.

### 4. Apply Database Migrations & Configure Supabase Auth
Apply the SQL migrations in order against your Supabase project (via `supabase db push` or after manual review in the Supabase Dashboard SQL Editor):
1. [`supabase/migrations/20261207000001_create_profiles.sql`](supabase/migrations/20261207000001_create_profiles.sql) (M5 user profiles & signup trigger)
2. [`supabase/migrations/20261214000001_create_watchlist_and_favorites.sql`](supabase/migrations/20261214000001_create_watchlist_and_favorites.sql) (M6 watchlist & favorites tables + RLS)
3. [`supabase/migrations/20261214000002_create_reviews.sql`](supabase/migrations/20261214000002_create_reviews.sql) (M7 community reviews table, RLS & safe reviewer lookup RPC)

Then configure in **Authentication -> URL Configuration**:
- **Site URL:** `https://cinevault-2-0.vercel.app` (or `http://localhost:5173` for local development)
- **Additional Redirect URLs:** `https://cinevault-2-0.vercel.app/reset-password` and `http://localhost:5173/reset-password`

### 5. Run Development Server
```bash
npm run dev
```
Open [http://localhost:5173](http://localhost:5173).

### 6. Automated Testing & Verification
```bash
# Run Vitest test suite (121 tests across 14 files)
npm test

# Run TypeScript compiler check
npx tsc --noEmit

# Run production build
npm run build
```

### 7. Production Deployment (Vercel)
- Live URL: **[https://cinevault-2-0.vercel.app](https://cinevault-2-0.vercel.app)**
- Framework Preset: `vite` (`npm run build` -> `dist/`), Node `22.x`, with [`vercel.json`](vercel.json) handling SPA route fallbacks.
- Configure the same `VITE_*` variables in **Vercel Project Settings -> Environment Variables** (`Production`, `Preview`, `Development`).

---

## 📦 Current Scope & Upcoming Milestones

| Feature | Current Status | Future Roadmap Target |
| :--- | :--- | :--- |
| **Media Discovery & Details** | **Live TMDB Data** | Milestone 3 (Complete) |
| **Cast, Crew, Trailers, Streaming** | **Live TMDB Data** | Milestone 3 (Complete) |
| **Global Omni-Search (`Ctrl+K`)** | **Live TMDB Multi-Search** | Milestone 4 (Complete — Movies & TV Shows) |
| **Supabase Auth & User Profiles** | **Implemented (RLS, Save & Cancel)** | Milestone 5–6 (Complete — Profile management & Vault links) |
| **Personal Watchlist & Favorites** | **Live Supabase Persistence** | Milestone 6 (Complete — Protected routes, RLS schema, TMDB hydration) |
| **Community Reviews & Ratings** | **Implemented (RLS & CRUD UI)** | Milestone 7 (Complete — Detail reviews, sorting, filters, spoilers) |
| **Community Verdicts Quick Tags** | Local Zustand Prototype | Preserved (Short sentiment badges complementing M7 reviews) |
| **Actor Profiles (`/person/:id`)** | Scaffolding | Future Milestone (Filmmaker biography & filmography) |

---

## 📜 License
Distributed under the MIT License. See `LICENSE` for details.
