# CineVault 2.0 — Milestone 4 Architecture Specification
## Global Omni-Search & Command Palette

**Status:** Implemented on `feat/m2-discovery`  
**Scope:** Live TMDB multi-search (`/search/multi`) across Movies & TV Shows, debounced React Query orchestration, accessible `CommandPalette` modal, keyboard shortcut handling, and responsive `Navbar` integration.

---

## 1. Architecture Overview

Milestone 4 replaces the temporary prototype search modal in `src/App.tsx` with a live, keyboard-accessible `CommandPalette` wired to TMDB's `/search/multi` endpoint and CineVault 2.0's existing M3 React Router architecture (`/movie/:id` and `/tv/:id`).

All components strictly adhere to the active **Premium Blue-Grey Editorial** theme (`#446879` / `#385665` / `#527789` canvas and white editorial result surfaces `#FFFFFF` with `#DEDFDC` crisp borders and `#202020` / `#686868` typography).

---

## 2. Data Layer & API Integration

### 2.1 TMDB Type Definitions (`src/types/tmdb.ts`)
- Added `TMDBRawMultiSearchItem` modeling mixed TMDB `/search/multi` responses (`media_type: 'movie' | 'tv' | 'person' | string`, `title`/`name`, `release_date`/`first_air_date`, `poster_path`, `vote_average`, `genre_ids`).

### 2.2 Multi-Search Endpoint (`src/services/tmdb/api.ts`)
- `searchMulti(query: string, page = 1, signal?: AbortSignal)`:
  - Queries `/search/multi` with `query`, `page`, and `include_adult: false` via `tmdbFetch`.
  - Forwards React Query's `AbortSignal` so superseded requests cancel cleanly as the user types.

### 2.3 Domain Normalization (`src/services/tmdb/mappers.ts`)
- `mapMultiSearchToDomain(results, genreMap?)`:
  - Filters strictly to `media_type === 'movie' || media_type === 'tv'`.
  - Intentionally excludes `'person'` entries because person profile detail routes (`/person/:id`) are outside Milestone 4 scope; this ensures every rendered search result resolves to a real, supported `/movie/:id` or `/tv/:id` route.
  - Reuses `mapTMDBMovieToNormalized` and `mapTMDBTVToNormalized` so search results share the exact `NormalizedMediaItem` domain model used across Discovery cards.
  - Handles missing posters with deterministic SVG placeholders (`getPlaceholderImageUri`) and missing dates as `'N/A'`.

---

## 3. Debouncing, Caching & Query Lifecycle (`src/hooks/useSearch.ts`)

- **Constants:**
  - `MIN_SEARCH_QUERY_LENGTH = 2`
  - `SEARCH_DEBOUNCE_MS = 350`
- **`useDebouncedSearchTerm(value, delayMs)`:**
  - Resets immediately to `''` when trimmed input has fewer than 2 characters, clearing stale result lists and avoiding unnecessary API calls.
  - Schedules a `350ms` timeout and clears it on unmount or subsequent keystrokes.
- **`useMultiSearch(rawQuery, debounceMs)`:**
  - Uses TanStack Query with key `['tmdb', 'search', 'multi', debouncedQuery]`, `staleTime: 5 minutes`, and `gcTime: 30 minutes`.
  - Merges human-readable genre labels from the cached `useGenres()` map.
  - Exposes `isDebouncing`, `isLoading`, `isError`, `error`, and `refetch` so the UI never flashes an empty state prematurely while typing or waiting out the debounce window.
  - Does **not** substitute fake or hardcoded movies on error or missing API key (`TMDBAuthError` disables retry and surfaces explicit feedback).

---

## 4. Command Palette Component (`src/components/search/CommandPalette.tsx`)

### 4.1 Keyboard Shortcuts & Input Guards
- Registers a single global `keydown` listener on `window` (cleaned up on unmount):
  - **Open/Toggle:** `Ctrl+K` (Windows/Linux) or `Cmd+K` (`metaKey` on macOS).
  - **Close:** `Escape`.
  - **Shortcut Guard:** Ignores global `Ctrl+K` / `Cmd+K` / `Escape` events originating from unrelated `<input>`, `<textarea>`, `<select>`, or `contentEditable` elements so typing in forms (e.g., Community Verdict submission inputs) is never hijacked.

### 4.2 Accessibility & Focus Management
- Implements WAI-ARIA combobox/listbox semantics:
  - Modal dialog (`role="dialog"`, `aria-modal="true"`, `aria-labelledby="command-palette-title"`).
  - Input (`role="combobox"`, `aria-expanded`, `aria-controls="command-palette-listbox"`, `aria-activedescendant`, `aria-autocomplete="list"`).
  - Result items (`role="option"`, `aria-selected`).
- Automatically focuses the search input on open; clears transient query/selection state on close and restores focus to the trigger element when dismissed without navigating.
- Supports `ArrowDown` / `ArrowUp` cyclic selection (keeping the active item scrolled into view via `scrollIntoView({ block: 'nearest' })`), `Enter` to open the active title, and mouse hover/click selection.

### 4.3 Visual & Error States
- **Idle (`< 2` characters):** Guides the user to enter at least 2 characters.
- **Debouncing / Loading:** Shows spinner feedback without premature `"No Matching Titles Found"`.
- **Empty (`0` results):** Clear no-match message displaying the active debounced term.
- **Error:** Honest alert state displaying `error.message` with a working `RETRY SEARCH` button.
- **Result Row:** Crisp 2:3 poster thumbnail (with `onError` fallback to SVG placeholder), title, distinct **Movie** (`emerald`) vs **TV Show** (`sky`) badge, release/first-air year, primary genre, and TMDB rating.

---

## 5. Responsive Navigation Integration (`src/components/layout/Navbar.tsx`)

- **Desktop & Tablet (`>= 768px`):** Primary search trigger button displays platform-aware shortcut hint (`⌘K` or `Ctrl+K` via `getPlatformShortcut()`) with `aria-haspopup="dialog"` and `aria-expanded`.
- **Mobile (`< 768px`):**
  - Top-bar search icon button (`md:hidden`) prevents duplicate search controls at tablet breakpoints (`768px–1023px`) while keeping search 1-tap reachable on mobile viewports.
  - Mobile drawer includes a dedicated `Search movies & TV...` button that closes the drawer cleanly before opening `CommandPalette`.
- **Navigation Behavior:** Selecting any result closes `CommandPalette` and navigates via React Router to `/movie/:id` or `/tv/:id`. M3's `ScrollManager` ensures every newly opened detail route starts at scroll `0` and preserves Back/Forward history.

---

## 6. Known Limitations / Future Milestones

- **Person Profiles:** Filmmaker/cast entries (`media_type: 'person'`) are filtered out of search results until dedicated `/person/:id` profile pages are introduced in a future milestone.
- **Live Credentials:** Live `/search/multi` queries require a valid `VITE_TMDB_API_KEY`; without credentials or on network failures, the palette displays an explicit error banner with Retry rather than fabricated mock results.
