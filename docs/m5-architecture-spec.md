# CineVault 2.0 — Milestone 5 Architecture Specification
## Supabase Authentication & User Profiles Foundation

**Status:** Implemented on `feat/m2-discovery`  
**Scope:** `@supabase/supabase-js` client integration, email/password authentication, persistent session restoration, password reset flow, protected routing, Navbar account controls, and PostgreSQL `public.profiles` schema with trigger & Row Level Security (RLS).

---

## 1. Architecture Overview

Milestone 5 establishes a production-minded Supabase Authentication and PostgreSQL foundation without altering any public TMDB discovery (`/`), detail (`/movie/:id`, `/tv/:id`), or Milestone 4 Omni-Search (`Ctrl+K`/`Cmd+K`) behavior.

All authentication views share the **Premium Blue-Grey Editorial** design system (`#446879` canvas, `#FFFFFF` editorial cards, `#DEDFDC` crisp borders, `#304957` primary CTAs, Plus Jakarta Sans / Inter / Space Mono typography).

---

## 2. Supabase Client & Environment Safety

### 2.1 Environment Variables (`src/vite-env.d.ts`, `.env.example`)
- Required public frontend variables:
  - `VITE_SUPABASE_URL` — Project API URL (`https://<project-ref>.supabase.co` or local Supabase CLI URL)
  - `VITE_SUPABASE_ANON_KEY` — Public Supabase anonymous/publishable key
- **Secret Protection:**
  - `.env.local` remains strictly excluded in `.gitignore`.
  - Frontend code never references, reads, or exposes `SUPABASE_SERVICE_ROLE_KEY` or privileged keys.
- **Graceful Degradation (`src/services/supabase/client.ts`):**
  - `hasSupabaseConfig()` validates HTTP(S) protocol and rejects placeholder values (`https://your-project-id.supabase.co`, `your_supabase_anon_key_here`).
  - When unconfigured, `getSupabaseClient()` returns `null`, public discovery routes continue uninterrupted, and auth screens display a clear development notice (`getSupabaseConfigStatus().message`).
  - Configured clients enable `persistSession: true`, `autoRefreshToken: true`, and `detectSessionInUrl: true`.

---

## 3. Database Schema & Row Level Security (`supabase/migrations/`)

### 3.1 Migration: `supabase/migrations/20261207000001_create_profiles.sql`
Defines **only** the foundational `public.profiles` table (M6+ domain tables such as watchlist, favorites, reviews, ratings, and collections are intentionally deferred):

| Column | Type | Constraints / Default |
| :--- | :--- | :--- |
| `id` | `uuid` | `PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE` |
| `display_name` | `text` | `NOT NULL`, trimmed length `1..80` (`profiles_display_name_length`) |
| `avatar_url` | `text` | Nullable; `<= 2048` chars and must match `^https?://` (`profiles_avatar_url_protocol`) |
| `created_at` | `timestamptz` | `NOT NULL DEFAULT timezone('utc', now())` |
| `updated_at` | `timestamptz` | `NOT NULL DEFAULT timezone('utc', now())` |

- **Indexes:**
  - Primary key index on `id`
  - `idx_profiles_display_name_lower` on `lower(display_name)`
  - `idx_profiles_created_at` on `created_at DESC`

### 3.2 Database Triggers
1. **`public.handle_profiles_before_update()`:**
   - Runs `BEFORE UPDATE ON public.profiles` with `SET search_path = ''`.
   - Protects `id` and `created_at` against modification, trims text values, converts blank `avatar_url` to `NULL`, and refreshes `updated_at`.
2. **`public.handle_new_user()` (`SECURITY DEFINER`, `SET search_path = ''`):**
   - Runs `AFTER INSERT ON auth.users`.
   - Automatically provisions a `public.profiles` row using `raw_user_meta_data ->> 'display_name'` (with safe fallback to `full_name`, email prefix, or `'Cinema Member'`, capped at 80 chars) and validated `http(s)://` `avatar_url`.
   - Uses `ON CONFLICT (id) DO NOTHING` and revokes direct `EXECUTE` privileges from `PUBLIC`, `anon`, and `authenticated`.

### 3.3 Row Level Security (RLS)
- `ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;`
- Privileges: `REVOKE ALL` from `PUBLIC, anon, authenticated`; scoped `GRANT SELECT` and column-restricted `GRANT UPDATE (display_name, avatar_url)` to `authenticated`.
- Policies:
  - **Read own profile:** `FOR SELECT TO authenticated USING ((SELECT auth.uid()) = id)`
  - **Update own profile:** `FOR UPDATE TO authenticated USING ((SELECT auth.uid()) = id) WITH CHECK ((SELECT auth.uid()) = id)`

---

## 4. Authentication & Routing Architecture

### 4.1 Services & Store
- [`src/services/supabase/auth.ts`](../src/services/supabase/auth.ts): `signUpWithEmail`, `signInWithEmail`, `signOutSession`, `requestPasswordReset`, `updateUserPassword`, and `getCurrentSession`.
- [`src/services/supabase/profiles.ts`](../src/services/supabase/profiles.ts): `fetchOwnProfile` and `updateOwnProfile` with input validation.
- [`src/stores/auth-store.ts`](../src/stores/auth-store.ts): Zustand `useAuthStore` managing `session`, `user`, `profile`, `isInitialized`, `isLoading`, `isPasswordRecovery`, `authError`, `profileError`, and lifecycle actions. Unconfirmed signups with `session === null` never elevate into an authenticated state.
- [`src/lib/auth-validation.ts`](../src/lib/auth-validation.ts): Shared email, password strength (`>= 8` chars), display name, URL protocol validation, and `getSafeRedirectPath` (blocking external/protocol-relative open redirects).

### 4.2 Routes & UI Components (`src/App.tsx`, `src/components/auth/`)
- `/login` — [`LoginPage.tsx`](../src/components/auth/LoginPage.tsx) (preserves safe `location.state.from` destination post-login)
- `/signup` — [`SignUpPage.tsx`](../src/components/auth/SignUpPage.tsx) (supports both immediate session and email-confirmation flows)
- `/forgot-password` — [`ForgotPasswordPage.tsx`](../src/components/auth/ForgotPasswordPage.tsx) (dispatches recovery emails targeting `/reset-password`)
- `/reset-password` — [`ResetPasswordPage.tsx`](../src/components/auth/ResetPasswordPage.tsx) (handles Supabase `PASSWORD_RECOVERY` updates)
- `/profile` — [`ProfilePage.tsx`](../src/components/auth/ProfilePage.tsx) wrapped in [`ProtectedRoute.tsx`](../src/components/auth/ProtectedRoute.tsx) (reads & updates `public.profiles` via RLS, displays account metadata, and triggers sign-out)
- [`Navbar.tsx`](../src/components/layout/Navbar.tsx): Responsive authenticated (`Profile`, `Sign Out`) and guest (`Sign In`, `Sign Up`) actions integrated cleanly across desktop, tablet, and mobile drawer without disturbing M4 Omni-Search triggers.
