# CineVault 2.0 — Milestone 3 Architecture Specification
**Media Details, Cast & Crew, Dynamic Trailers & Streaming Providers**

**Status:** IMPLEMENTED & VERIFIED  
**Version:** 3.0.0  
**Theme:** Premium Blue-Grey Editorial (`#446879` canvas, `#385665` alternate, white cards `#FFFFFF`)  

---

## 1. System Architecture Overview

Milestone 3 transforms CineVault 2.0 into a multi-page media exploration platform powered by `react-router-dom` v6 and TanStack Query.

```
                    ┌─────────────────────────┐
                    │     App (BrowserRouter)  │
                    └────────────┬────────────┘
                                 │
           ┌─────────────────────┴─────────────────────┐
           │                                           │
  ┌────────▼────────┐                         ┌────────▼────────┐
  │ Route "/"       │                         │ Route "/movie/:id"
  │ DiscoveryHome   │                         │ Route "/tv/:id" │
  └────────┬────────┘                         │ MediaDetailPage │
           │                                  └────────┬────────┘
     [9 Discovery                              ┌───────┴───────┬───────────────┐
       Sections]                               │               │               │
                            ┌──────────────────▼──┐   ┌────────▼────────┐  ┌───▼────────────┐
                            │   MediaDetailHero   │   │  TrailerPlayer  │  │  CastCarousel  │
                            └─────────────────────┘   └─────────────────┘  └────────────────┘
                                                                                   │
                                                                           ┌───────▼────────┐
                                                                           │  WhereToWatch  │
                                                                           └────────────────┘
```

---

## 2. Client-Side Routing Architecture

- **Router Framework:** `react-router-dom` v6 (`BrowserRouter`, `Routes`, `Route`, `useNavigate`, `useParams`).
- **Route Manifest:**
  - `/` — Homepage Discovery Hub with 9 discovery sections (`DiscoveryHome.tsx`).
  - `/movie/:id` — Movie Detail View with dynamic parameter extraction (`MediaDetailPage.tsx` with `mediaType="movie"`).
  - `/tv/:id` — TV Series Detail View (`MediaDetailPage.tsx` with `mediaType="tv"`).
  - `*` — Wildcard redirect back to `/`.
- **Navigation Linking:** All 46+ discovery cards in `MovieCard.tsx`, the hero "EXPLORE TITLE" CTA, and featured consensus cards link to `/${item.mediaType}/${item.rawId}`.
- **Scroll Behavior:** Navigating between routes or refreshing maintains smooth history back/forward state. Hero CTA scrolls smoothly to `#trailer-section`.

---

## 3. TMDB Endpoints & Data Ingestion

The application interacts with 10 detail-oriented TMDB v3 API endpoints (plus the 5 existing M2 discovery endpoints):

### Movie Endpoints
- `GET /movie/{movie_id}` — Movie runtime, budget, revenue, status, release date, tagline, overview.
- `GET /movie/{movie_id}/credits` — Complete cast list and crew leadership.
- `GET /movie/{movie_id}/videos` — YouTube trailers (filtered for official/fallback trailers).
- `GET /movie/{movie_id}/watch/providers` — Streaming, rental, and buy availability by country (JustWatch).
- `GET /movie/{movie_id}/release_dates` — National theatrical release dates and age certifications (`ISO 3166-1`).

### TV Endpoints
- `GET /tv/{series_id}` — Season count, episode count, original language, tagline, overview.
- `GET /tv/{series_id}/credits` — Television cast and series crew leadership.
- `GET /tv/{series_id}/videos` — TV series YouTube trailers.
- `GET /tv/{series_id}/watch/providers` — Regional streaming availability.
- `GET /tv/{series_id}/content_ratings` — Television content ratings by region (`U/A 16+`, `TV-MA`, etc.).

---

## 4. TanStack Query Hooks & Caching Strategy

All remote detail data is managed via dedicated hooks in `src/hooks/useMediaDetails.ts`:

1. **`useMediaDetails(id, mediaType)`**
   - **Query Key:** `['tmdb', mediaType, id, 'details', isMock]`
   - **Stale Time:** 15 minutes (`1000 * 60 * 15`)
   - Parallelizes details fetch with release dates/content ratings. Extracts Indian certification (`UA`) or non-deceptive US fallback (`PG-13 (US)`).
2. **`useMediaCredits(id, mediaType)`**
   - **Query Key:** `['tmdb', mediaType, id, 'credits', isMock]`
   - **Stale Time:** 24 hours (`1000 * 60 * 60 * 24`)
   - Filters and deduplicates crew into Directors, Writers/Screenplay, Cinematographers, and Creators.
3. **`useMediaVideos(id, mediaType)`**
   - **Query Key:** `['tmdb', mediaType, id, 'videos', isMock]`
   - **Stale Time:** 24 hours
   - Selects the single best YouTube trailer (`type: 'Trailer'`, prioritizing `isOfficial: true` over unofficial trailers; excludes teasers, featurettes, and clips).
4. **`useWatchProviders(id, mediaType, region)`**
   - **Query Key:** `['tmdb', mediaType, id, 'watch_providers', region, isMock]`
   - **Stale Time:** 1 hour
   - Normalizes providers for target region into `flatrate`, `rent`, and `buy`.

### Anti-Deception & Live Error Handling
- When `hasTMDBKey() === true`, API errors (HTTP 404, 500, or network timeouts) reject and surface directly to the UI via `ErrorCard`.
- Remote live failures are **never** silently substituted with mock data.
- Mock mode only activates when `hasTMDBKey() === false`.

---

## 5. Component Suite & Responsibilities

| Component | File | Responsibilities |
| :--- | :--- | :--- |
| **MediaDetailHero** | `src/components/details/MediaDetailHero.tsx` | Full-bleed TMDB backdrop with blue-grey scrims, 2:3 poster, formatted runtime, certification badge, TMDB score, tagline, synopsis, Watch Trailer CTA, Save to Vault CTA, Cast Verdict CTA, and live verdict badge. |
| **TrailerPlayer** | `src/components/details/TrailerPlayer.tsx` | Responsive 16:9 single-trailer YouTube embed (`youtube-nocookie.com`), no autoplay, safe external YouTube link button, and clean `Trailer Unavailable` empty state. |
| **CastCarousel** | `src/components/details/CastCarousel.tsx` | Horizontal reel with actor portraits, character roles, initials fallback, and dedicated Director, Writer, Cinematographer, and TV Creator leadership cards. |
| **WhereToWatch** | `src/components/details/WhereToWatch.tsx` | Default region `IN` (India) with interactive region switcher (`IN`, `US`, `GB`, `CA`, `AU`), Stream/Rent/Buy provider grid, verified TMDB logos, JustWatch deep links, and compliance attribution. |
| **MediaDetailPage** | `src/components/details/MediaDetailPage.tsx` | Orchestrates queries, handles loading skeletons and 404 error cards, and renders the 4-part cinematic experience. |

---

## 6. Regional Provider & India-First Behavior

- **Default Region:** Defaults to `IN` (India).
- **Supported Regions:** `IN` (India), `US` (United States), `GB` (United Kingdom), `CA` (Canada), `AU` (Australia).
- **Data Integrity:** Only providers returned in the TMDB payload are rendered. The application **never** invents provider availability, pricing, or subscription plans.
- **JustWatch Compliance:** Displays TMDB's official JustWatch deep link and the mandatory JustWatch / TMDB attribution banner.

---

## 7. State Management & Current Limitations

| State Domain | Implementation | Scope / Limitations |
| :--- | :--- | :--- |
| **UI State** | Zustand (`useUIStore`) | Ephemeral (command palette, mobile drawer, region preference). |
| **Community Verdicts** | Zustand (`useVerdictStore`) | Client-side demonstration store with local state updates. Cloud persistence and cross-user consensus sync will connect in **Milestone 5** with Supabase PostgreSQL. |
| **Watchlist / My Vault** | Local State | Demonstrates visual feedback and toast confirmation. Persistent user watchlists with RLS will connect in **Milestone 6** with Supabase Auth. |
| **Ticket Booking** | None | CineVault is strictly an informational media catalog and does not sell tickets or check cinema seating. |

---

## 8. Security & Environment Setup

- `.env.local` is ignored in Git and must contain:
  ```env
  VITE_TMDB_API_KEY="your_api_key_here"
  VITE_DEFAULT_REGION="IN"
  ```
- No credentials are ever committed or exposed in client bundles.
- YouTube embeds strictly use `youtube-nocookie.com` with no autoplay.
- All external links enforce `target="_blank" rel="noopener noreferrer"`.
