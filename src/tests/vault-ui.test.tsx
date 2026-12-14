import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter, Routes, Route, useLocation } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { Session, User } from '@supabase/supabase-js';
import Navbar from '@/components/layout/Navbar';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import LoginPage from '@/components/auth/LoginPage';
import ProfilePage from '@/components/auth/ProfilePage';
import WatchlistPage from '@/components/vault/WatchlistPage';
import FavoritesPage from '@/components/vault/FavoritesPage';
import MovieCard from '@/components/home/MovieCard';
import MediaDetailHero from '@/components/details/MediaDetailHero';
import * as supabaseClientModule from '@/services/supabase/client';
import * as supabaseProfilesService from '@/services/supabase/profiles';
import * as watchlistService from '@/services/supabase/watchlist';
import * as favoritesService from '@/services/supabase/favorites';
import * as tmdbApi from '@/services/tmdb/api';
import { useAuthStore } from '@/stores/auth-store';
import { useUIStore } from '@/stores/ui-store';
import { useVerdictStore } from '@/stores/verdict-store';
import { UserProfile } from '@/types/auth';
import { DetailedMediaItem } from '@/types/details';
import { NormalizedMediaItem } from '@/types/media';
import { SavedMediaRecord } from '@/types/vault';

const mockUser = {
  id: 'user-m6-001',
  email: 'curator@cinevault.dev',
  user_metadata: { display_name: 'Aarav Curator' },
  app_metadata: {},
  aud: 'authenticated',
  created_at: '2026-12-01T00:00:00.000Z',
} as unknown as User;

const mockSession = {
  access_token: 'mock-m6-token',
  refresh_token: 'mock-m6-refresh',
  expires_in: 3600,
  token_type: 'bearer',
  user: mockUser,
} as unknown as Session;

const mockProfile: UserProfile = {
  id: 'user-m6-001',
  display_name: 'Aarav Curator',
  avatar_url: 'https://example.com/curator.jpg',
  created_at: '2026-12-01T00:00:00.000Z',
  updated_at: '2026-12-14T10:00:00.000Z',
};

const movieCardItem: NormalizedMediaItem = {
  id: 'movie-693134',
  rawId: 693134,
  mediaType: 'movie',
  title: 'Dune: Part Two',
  year: '2024',
  releaseDate: '2024-02-27',
  synopsis: 'Paul Atreides unites with Chani.',
  posterUrl: 'https://image.tmdb.org/t/p/w500/1pdfLvkbY9ohJlCjQH2CZjjYVvJ.jpg',
  backdropUrl: 'https://image.tmdb.org/t/p/w1280/xOMo8BRK7PfcJv9JCnx7s5hj0PX.jpg',
  tmdbRating: 8.5,
  tmdbVotes: '14,200',
  genreIds: [878],
  genreNames: ['Science Fiction'],
  popularity: 500,
};

const movieHeroDetails: DetailedMediaItem = {
  id: 'movie-693134',
  rawId: 693134,
  mediaType: 'movie',
  title: 'Dune: Part Two',
  overview: 'Paul Atreides unites with Chani and the Fremen.',
  releaseDate: '2024-02-27',
  year: '2024',
  posterUrl: 'https://image.tmdb.org/t/p/w500/1pdfLvkbY9ohJlCjQH2CZjjYVvJ.jpg',
  backdropUrl: 'https://image.tmdb.org/t/p/w1280/xOMo8BRK7PfcJv9JCnx7s5hj0PX.jpg',
  tmdbRating: 8.5,
  tmdbVotes: '14,200',
  genres: [{ id: 878, name: 'Science Fiction' }],
  status: 'Released',
  certification: 'UA (IN)',
  runtimeMinutes: 166,
  runtimeFormatted: '2h 46m',
};

function createTestQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        retryDelay: 1,
        staleTime: 1000 * 60 * 5,
      },
    },
  });
}

function PathTracker() {
  const loc = useLocation();
  return <div data-testid="vault-path">{loc.pathname}</div>;
}

function renderVaultApp(
  initialEntries: string[] = ['/watchlist'],
  queryClient: QueryClient = createTestQueryClient(),
  extra?: React.ReactNode
) {
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={initialEntries}>
        <Navbar />
        <PathTracker />
        {extra}
        <Routes>
          <Route path="/" element={<div data-testid="home-view">Discovery Home</div>} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/movie/:id" element={<div data-testid="movie-detail-route">Movie Detail Route</div>} />
          <Route path="/tv/:id" element={<div data-testid="tv-detail-route">TV Detail Route</div>} />
          <Route
            path="/watchlist"
            element={
              <ProtectedRoute>
                <WatchlistPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/favorites"
            element={
              <ProtectedRoute>
                <FavoritesPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <ProfilePage />
              </ProtectedRoute>
            }
          />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>
  );
}

function stubMovieAndTvDetails() {
  vi.stubEnv('VITE_TMDB_API_KEY', 'test-m6-tmdb-key');
  vi.spyOn(tmdbApi, 'getMovieDetails').mockResolvedValue({
    id: 693134,
    title: 'Dune: Part Two',
    original_title: 'Dune: Part Two',
    overview: 'Paul Atreides unites with Chani.',
    poster_path: '/1pdfLvkbY9ohJlCjQH2CZjjYVvJ.jpg',
    backdrop_path: '/xOMo8BRK7PfcJv9JCnx7s5hj0PX.jpg',
    release_date: '2024-02-27',
    runtime: 166,
    vote_average: 8.5,
    vote_count: 14200,
    popularity: 500,
    genres: [{ id: 878, name: 'Science Fiction' }],
    tagline: 'Long live the fighters.',
    status: 'Released',
  });
  vi.spyOn(tmdbApi, 'getMovieReleaseDates').mockResolvedValue({
    id: 693134,
    results: [],
  });
  vi.spyOn(tmdbApi, 'getTVDetails').mockResolvedValue({
    id: 126308,
    name: 'Shogun',
    original_name: 'Shōgun',
    overview: 'Lord Toranaga fights for survival in feudal Japan.',
    poster_path: '/7O4iVfOMQmdCSxhOg1WnzG1AgYT.jpg',
    backdrop_path: '/5zmiBoMzeeVdQ62no55JOJMY498.jpg',
    first_air_date: '2024-02-27',
    number_of_seasons: 1,
    number_of_episodes: 10,
    episode_run_time: [60],
    vote_average: 8.7,
    vote_count: 4500,
    popularity: 420,
    genres: [{ id: 18, name: 'Drama' }],
    tagline: 'An empire balanced on a blade.',
    status: 'Returning Series',
  });
  vi.spyOn(tmdbApi, 'getTVContentRatings').mockResolvedValue({
    id: 126308,
    results: [],
  });
}

describe('Milestone 6 — Watchlist, Favorites & Profile UI Integration', () => {
  beforeEach(() => {
    vi.stubEnv('VITE_SUPABASE_URL', 'https://cinevault-m6-ui.supabase.co');
    vi.stubEnv('VITE_SUPABASE_ANON_KEY', 'sb_publishable_m6_ui_key');
    supabaseClientModule.resetSupabaseClient();
    useUIStore.setState({
      isCommandPaletteOpen: false,
      isMobileMenuOpen: false,
      preferredRegion: 'IN',
    });
    useVerdictStore.setState({ verdicts: [] });
    useAuthStore.setState({
      user: null,
      session: null,
      profile: null,
      isConfigured: true,
      isInitialized: true,
      isLoading: false,
      isPasswordRecovery: false,
      authError: null,
      profileError: null,
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
    supabaseClientModule.resetSupabaseClient();
  });

  it('redirects unauthenticated users from /watchlist and /favorites to /login', async () => {
    const firstRender = renderVaultApp(['/watchlist']);
    expect(screen.getByTestId('vault-path')).toHaveTextContent('/login');
    expect(screen.getByRole('heading', { name: /Welcome Back/i })).toBeInTheDocument();
    firstRender.unmount();

    renderVaultApp(['/favorites']);
    expect(screen.getByTestId('vault-path')).toHaveTextContent('/login');
    expect(screen.getByRole('heading', { name: /Welcome Back/i })).toBeInTheDocument();
  });

  it('handles Watchlist loading, error+retry, and empty states cleanly', async () => {
    useAuthStore.setState({ user: mockUser, session: mockSession, profile: mockProfile });
    vi.spyOn(favoritesService, 'fetchFavorites').mockResolvedValue([]);

    let failuresRemaining = 2;
    const fetchSpy = vi
      .spyOn(watchlistService, 'fetchWatchlist')
      .mockImplementation(async () => {
        if (failuresRemaining > 0) {
          failuresRemaining -= 1;
          throw new Error('Supabase watchlist query timed out.');
        }
        return [];
      });

    renderVaultApp(['/watchlist']);

    expect(
      await screen.findByText(/Unable to Load My Watchlist/i)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Supabase watchlist query timed out\./i)
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Retry Loading/i }));

    expect(
      await screen.findByRole('heading', { name: /Your Watchlist Is Empty/i })
    ).toBeInTheDocument();
    expect(fetchSpy).toHaveBeenCalledTimes(3);
  });

  it('shows Watchlist loading skeleton while query is pending', () => {
    useAuthStore.setState({ user: mockUser, session: mockSession, profile: mockProfile });
    vi.spyOn(watchlistService, 'fetchWatchlist').mockReturnValue(new Promise(() => {}));
    vi.spyOn(favoritesService, 'fetchFavorites').mockReturnValue(new Promise(() => {}));

    renderVaultApp(['/watchlist']);
    expect(screen.getByRole('status', { name: /Loading My Watchlist/i })).toBeInTheDocument();
  });

  it('hydrates /watchlist movies & TV shows, filters by type, cross-toggles Favorites, and removes titles', async () => {
    stubMovieAndTvDetails();
    useAuthStore.setState({ user: mockUser, session: mockSession, profile: mockProfile });

    const watchlistRows: SavedMediaRecord[] = [
      {
        id: 'wl-1',
        user_id: mockUser.id,
        tmdb_id: 693134,
        media_type: 'movie',
        created_at: '2026-12-14T10:00:00.000Z',
      },
      {
        id: 'wl-2',
        user_id: mockUser.id,
        tmdb_id: 126308,
        media_type: 'tv',
        created_at: '2026-12-14T09:00:00.000Z',
      },
    ];
    const favoriteRows: SavedMediaRecord[] = [];

    vi.spyOn(watchlistService, 'fetchWatchlist').mockImplementation(async () => [
      ...watchlistRows,
    ]);
    vi.spyOn(watchlistService, 'removeFromWatchlist').mockImplementation(async (_, item) => {
      const idx = watchlistRows.findIndex(
        (r) => r.tmdb_id === item.tmdbId && r.media_type === item.mediaType
      );
      if (idx >= 0) watchlistRows.splice(idx, 1);
    });
    vi.spyOn(favoritesService, 'fetchFavorites').mockImplementation(async () => [
      ...favoriteRows,
    ]);
    vi.spyOn(favoritesService, 'addToFavorites').mockImplementation(async (uid, item) => {
      const rec: SavedMediaRecord = {
        id: `fav-${item.tmdbId}`,
        user_id: uid,
        tmdb_id: item.tmdbId,
        media_type: item.mediaType,
        created_at: '2026-12-14T12:00:00.000Z',
      };
      favoriteRows.unshift(rec);
      return rec;
    });

    renderVaultApp(['/watchlist']);

    expect(await screen.findByRole('heading', { name: /Dune: Part Two/i })).toBeInTheDocument();
    expect(await screen.findByRole('heading', { name: /Shogun/i })).toBeInTheDocument();

    // Verify detail links point to /movie/693134 and /tv/126308
    expect(
      screen.getByRole('link', { name: /View details for Dune: Part Two/i })
    ).toHaveAttribute('href', '/movie/693134');
    expect(
      screen.getByRole('link', { name: /View details for Shogun/i })
    ).toHaveAttribute('href', '/tv/126308');

    // Filter to TV Series only
    fireEvent.click(screen.getByRole('button', { name: /SERIES \(1\)/i }));
    expect(screen.queryByRole('heading', { name: /Dune: Part Two/i })).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Shogun/i })).toBeInTheDocument();

    // Reset filter to ALL
    fireEvent.click(screen.getByRole('button', { name: /ALL \(2\)/i }));
    expect(screen.getByRole('heading', { name: /Dune: Part Two/i })).toBeInTheDocument();

    // Cross-toggle Favorite on Dune from Watchlist card
    fireEvent.click(
      screen.getByRole('button', { name: /Add Dune: Part Two to Favorites/i })
    );
    expect(await screen.findByRole('status')).toHaveTextContent(
      /Added "Dune: Part Two" to Favorites/i
    );

    // Remove Shogun from Watchlist
    fireEvent.click(
      screen.getByRole('button', { name: /Remove from Watchlist: Shogun/i })
    );
    await waitFor(() => {
      expect(screen.queryByRole('heading', { name: /Shogun/i })).not.toBeInTheDocument();
    });
    expect(screen.getByRole('status')).toHaveTextContent(
      /Removed from your Watchlist/i
    );
  });

  it('synchronizes MovieCard, MediaDetailHero, and /favorites without duplicate inserts', async () => {
    stubMovieAndTvDetails();
    useAuthStore.setState({ user: mockUser, session: mockSession, profile: mockProfile });

    const watchlistRows: SavedMediaRecord[] = [];
    const favoriteRows: SavedMediaRecord[] = [];

    vi.spyOn(watchlistService, 'fetchWatchlist').mockImplementation(async () => [
      ...watchlistRows,
    ]);
    vi.spyOn(favoritesService, 'fetchFavorites').mockImplementation(async () => [
      ...favoriteRows,
    ]);
    const addFavoriteSpy = vi
      .spyOn(favoritesService, 'addToFavorites')
      .mockImplementation(async (uid, item) => {
        const rec: SavedMediaRecord = {
          id: `fav-${item.tmdbId}`,
          user_id: uid,
          tmdb_id: item.tmdbId,
          media_type: item.mediaType,
          created_at: '2026-12-14T12:00:00.000Z',
        };
        favoriteRows.unshift(rec);
        return rec;
      });
    vi.spyOn(favoritesService, 'removeFromFavorites').mockImplementation(async (_, item) => {
      const idx = favoriteRows.findIndex(
        (r) => r.tmdb_id === item.tmdbId && r.media_type === item.mediaType
      );
      if (idx >= 0) favoriteRows.splice(idx, 1);
    });

    const queryClient = createTestQueryClient();
    renderVaultApp(
      ['/favorites'],
      queryClient,
      <div data-testid="sync-playground">
        <MovieCard item={movieCardItem} />
        <MediaDetailHero details={movieHeroDetails} hasTrailer={false} />
      </div>
    );

    // Initially Favorites is empty
    expect(
      await screen.findByRole('heading', { name: /No Favorites Yet/i })
    ).toBeInTheDocument();

    // Click Favorite on MovieCard -> adds once and updates Hero button AND FavoritesPage!
    fireEvent.click(
      screen.getByRole('button', { name: /Add Dune: Part Two to Favorites/i })
    );

    await waitFor(() => {
      expect(addFavoriteSpy).toHaveBeenCalledTimes(1);
      expect(screen.getByRole('button', { name: /FAVORITED/i })).toHaveAttribute(
        'aria-pressed',
        'true'
      );
      expect(screen.getAllByRole('heading', { name: /Dune: Part Two/i }).length).toBeGreaterThanOrEqual(2);
    });

    // Removing from FavoritesPage syncs card & hero back to unfavorited
    fireEvent.click(
      screen.getByRole('button', { name: /Remove from Favorites: Dune: Part Two/i })
    );
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /No Favorites Yet/i })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /ADD TO FAVORITES/i })).toHaveAttribute(
        'aria-pressed',
        'false'
      );
    });
  });

  it('supports Profile Cancel revert, validation, Save persistence, and authenticated Navbar Vault links', async () => {
    useAuthStore.setState({ user: mockUser, session: mockSession, profile: mockProfile });
    vi.spyOn(watchlistService, 'fetchWatchlist').mockResolvedValue([
      {
        id: 'wl-1',
        user_id: mockUser.id,
        tmdb_id: 693134,
        media_type: 'movie',
        created_at: '2026-12-14T10:00:00.000Z',
      },
    ]);
    vi.spyOn(favoritesService, 'fetchFavorites').mockResolvedValue([]);
    const updateProfileSpy = vi
      .spyOn(supabaseProfilesService, 'updateOwnProfile')
      .mockResolvedValue({
        ...mockProfile,
        display_name: 'Aarav Director',
        avatar_url: 'https://example.com/director.jpg',
      });

    renderVaultApp(['/profile']);

    const nameInput = await screen.findByLabelText(/Display Name/i);
    const avatarInput = screen.getByLabelText(/Avatar Image URL/i);
    const cancelButton = screen.getByRole('button', { name: /CANCEL/i });

    // Clean state disables Cancel
    expect(cancelButton).toBeDisabled();

    // Navbar renders Watchlist & Favorites links for authenticated users
    expect(screen.getByRole('link', { name: /Open Watchlist/i })).toHaveAttribute(
      'href',
      '/watchlist'
    );
    expect(screen.getByRole('link', { name: /Open Favorites/i })).toHaveAttribute(
      'href',
      '/favorites'
    );

    // Editing marks form dirty and enables Cancel
    fireEvent.change(nameInput, { target: { value: 'Temporary Unsaved Name' } });
    fireEvent.change(avatarInput, { target: { value: 'invalid-url' } });
    expect(screen.getByText(/Unsaved changes/i)).toBeInTheDocument();
    expect(cancelButton).toBeEnabled();

    // Clicking Cancel reverts inputs back to persisted profile without saving
    fireEvent.click(cancelButton);
    expect(nameInput).toHaveValue('Aarav Curator');
    expect(avatarInput).toHaveValue('https://example.com/curator.jpg');
    expect(cancelButton).toBeDisabled();
    expect(updateProfileSpy).not.toHaveBeenCalled();

    // Editing cleanly and clicking SAVE PROFILE persists update
    fireEvent.change(nameInput, { target: { value: 'Aarav Director' } });
    fireEvent.change(avatarInput, { target: { value: 'https://example.com/director.jpg' } });
    fireEvent.click(screen.getByRole('button', { name: /SAVE PROFILE/i }));

    expect(
      await screen.findByText(/Profile updated cleanly via Supabase Row Level Security/i)
    ).toBeInTheDocument();
    expect(updateProfileSpy).toHaveBeenCalledWith(mockUser.id, {
      display_name: 'Aarav Director',
      avatar_url: 'https://example.com/director.jpg',
    });

    // Mobile drawer renders both My Watchlist & My Favorites links alongside Profile shortcuts
    fireEvent.click(screen.getByRole('button', { name: /Toggle Navigation Menu/i }));
    expect(screen.getByRole('link', { name: 'My Watchlist' })).toHaveAttribute(
      'href',
      '/watchlist'
    );
    expect(screen.getByRole('link', { name: 'My Favorites' })).toHaveAttribute(
      'href',
      '/favorites'
    );
  });
});
