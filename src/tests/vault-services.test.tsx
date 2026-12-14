import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { User } from '@supabase/supabase-js';
import * as supabaseClientModule from '@/services/supabase/client';
import * as watchlistService from '@/services/supabase/watchlist';
import * as favoritesService from '@/services/supabase/favorites';
import * as tmdbApi from '@/services/tmdb/api';
import { useAuthStore } from '@/stores/auth-store';
import {
  useFavorites,
  useMediaVaultStatus,
  useSavedMediaDetails,
  useWatchlist,
  useWatchlistMutations,
  useFavoriteMutations,
} from '@/hooks/useVault';
import { SavedMediaRecord } from '@/types/vault';

const mockUser = {
  id: 'user-vault-001',
  email: 'vault@cinevault.dev',
  user_metadata: { display_name: 'Vault Tester' },
  app_metadata: {},
  aud: 'authenticated',
  created_at: '2026-12-01T00:00:00.000Z',
} as unknown as User;

const sampleMovieWatchlist: SavedMediaRecord = {
  id: 'wl-uuid-1',
  user_id: 'user-vault-001',
  tmdb_id: 693134,
  media_type: 'movie',
  created_at: '2026-12-14T10:00:00.000Z',
};

const sampleTvFavorite: SavedMediaRecord = {
  id: 'fav-uuid-1',
  user_id: 'user-vault-001',
  tmdb_id: 126308,
  media_type: 'tv',
  created_at: '2026-12-14T11:00:00.000Z',
};

function createTestQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        staleTime: 1000 * 60 * 5,
      },
    },
  });
}

function createWrapper(client: QueryClient) {
  return function QueryWrapper({ children }: { children: React.ReactNode }) {
    return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
  };
}

describe('Milestone 6 Phase 3 — Watchlist & Favorites Services + React Query Synchronization', () => {
  beforeEach(() => {
    vi.stubEnv('VITE_SUPABASE_URL', 'https://cinevault-m6-test.supabase.co');
    vi.stubEnv('VITE_SUPABASE_ANON_KEY', 'sb_publishable_m6_test_key');
    supabaseClientModule.resetSupabaseClient();
    useAuthStore.setState({
      user: mockUser,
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

  it('fetches, inserts, deletes, and rejects invalid inputs in watchlist & favorites services', async () => {
    const orderMock = vi.fn().mockResolvedValue({
      data: [sampleMovieWatchlist],
      error: null,
    });
    const eqSelectMock = vi.fn().mockReturnValue({ order: orderMock });
    const selectMock = vi.fn().mockReturnValue({ eq: eqSelectMock });

    const singleInsertMock = vi.fn().mockResolvedValue({
      data: sampleTvFavorite,
      error: null,
    });
    const selectInsertMock = vi.fn().mockReturnValue({ single: singleInsertMock });
    const insertMock = vi.fn().mockReturnValue({ select: selectInsertMock });

    const eqDeleteMediaMock = vi.fn().mockResolvedValue({ error: null });
    const eqDeleteTmdbMock = vi.fn().mockReturnValue({ eq: eqDeleteMediaMock });
    const eqDeleteUserMock = vi.fn().mockReturnValue({ eq: eqDeleteTmdbMock });
    const deleteMock = vi.fn().mockReturnValue({ eq: eqDeleteUserMock });

    const fromMock = vi.fn().mockReturnValue({
      select: selectMock,
      insert: insertMock,
      delete: deleteMock,
    });

    vi.spyOn(supabaseClientModule, 'getSupabaseClient').mockReturnValue({
      from: fromMock,
    } as unknown as ReturnType<typeof supabaseClientModule.getSupabaseClient>);

    const watchlist = await watchlistService.fetchWatchlist('user-vault-001');
    expect(fromMock).toHaveBeenCalledWith('watchlist');
    expect(eqSelectMock).toHaveBeenCalledWith('user_id', 'user-vault-001');
    expect(watchlist).toEqual([sampleMovieWatchlist]);

    const addedFav = await favoritesService.addToFavorites('user-vault-001', {
      tmdbId: 126308,
      mediaType: 'tv',
    });
    expect(fromMock).toHaveBeenCalledWith('favorites');
    expect(insertMock).toHaveBeenCalledWith({
      user_id: 'user-vault-001',
      tmdb_id: 126308,
      media_type: 'tv',
    });
    expect(addedFav).toEqual(sampleTvFavorite);

    await watchlistService.removeFromWatchlist('user-vault-001', {
      tmdbId: 693134,
      mediaType: 'movie',
    });
    expect(eqDeleteUserMock).toHaveBeenCalledWith('user_id', 'user-vault-001');
    expect(eqDeleteTmdbMock).toHaveBeenCalledWith('tmdb_id', 693134);
    expect(eqDeleteMediaMock).toHaveBeenCalledWith('media_type', 'movie');

    await expect(
      watchlistService.addToWatchlist('user-vault-001', {
        tmdbId: 0,
        mediaType: 'movie',
      })
    ).rejects.toThrow(/valid positive TMDB identifier/i);
  });

  it('prevents duplicates on Postgres unique violation (23505) and explains unmigrated tables (PGRST205)', async () => {
    const maybeSingleMock = vi.fn().mockResolvedValue({
      data: sampleMovieWatchlist,
      error: null,
    });
    const eqMediaMock = vi.fn().mockReturnValue({ maybeSingle: maybeSingleMock });
    const eqTmdbMock = vi.fn().mockReturnValue({ eq: eqMediaMock });
    const eqUserMock = vi.fn().mockReturnValue({ eq: eqTmdbMock });
    const selectMock = vi.fn().mockReturnValue({ eq: eqUserMock });

    const singleInsertMock = vi.fn().mockResolvedValue({
      data: null,
      error: { code: '23505', message: 'duplicate key value violates unique constraint' },
    });
    const selectInsertMock = vi.fn().mockReturnValue({ single: singleInsertMock });
    const insertMock = vi.fn().mockReturnValue({ select: selectInsertMock });

    const orderMissingMock = vi.fn().mockResolvedValue({
      data: null,
      error: { code: 'PGRST205', message: "Could not find the table 'public.favorites'" },
    });
    const eqMissingMock = vi.fn().mockReturnValue({ order: orderMissingMock });

    const fromMock = vi.fn((table: string) => {
      if (table === 'watchlist') {
        return { insert: insertMock, select: selectMock };
      }
      return { select: vi.fn().mockReturnValue({ eq: eqMissingMock }) };
    });

    vi.spyOn(supabaseClientModule, 'getSupabaseClient').mockReturnValue({
      from: fromMock,
    } as unknown as ReturnType<typeof supabaseClientModule.getSupabaseClient>);

    const result = await watchlistService.addToWatchlist('user-vault-001', {
      tmdbId: 693134,
      mediaType: 'movie',
    });
    expect(result).toEqual(sampleMovieWatchlist);

    await expect(favoritesService.fetchFavorites('user-vault-001')).rejects.toThrow(
      /20261214000001_create_watchlist_and_favorites\.sql/i
    );
  });

  it('synchronizes Watchlist & Favorites state across React Query hooks and invalidates caches cleanly', async () => {
    const queryClient = createTestQueryClient();
    const invalidateSpy = vi.spyOn(queryClient, 'invalidateQueries');

    const watchlistRows: SavedMediaRecord[] = [];
    const favoriteRows: SavedMediaRecord[] = [];

    vi.spyOn(watchlistService, 'fetchWatchlist').mockImplementation(async () => [
      ...watchlistRows,
    ]);
    const addWatchlistSpy = vi
      .spyOn(watchlistService, 'addToWatchlist')
      .mockImplementation(async (uid, item) => {
        const record: SavedMediaRecord = {
          id: `wl-${item.tmdbId}`,
          user_id: uid,
          tmdb_id: item.tmdbId,
          media_type: item.mediaType,
          created_at: '2026-12-14T12:00:00.000Z',
        };
        watchlistRows.unshift(record);
        return record;
      });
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
      const record: SavedMediaRecord = {
        id: `fav-${item.tmdbId}`,
        user_id: uid,
        tmdb_id: item.tmdbId,
        media_type: item.mediaType,
        created_at: '2026-12-14T12:00:00.000Z',
      };
      favoriteRows.unshift(record);
      return record;
    });
    vi.spyOn(favoritesService, 'removeFromFavorites').mockImplementation(async (_, item) => {
      const idx = favoriteRows.findIndex(
        (r) => r.tmdb_id === item.tmdbId && r.media_type === item.mediaType
      );
      if (idx >= 0) favoriteRows.splice(idx, 1);
    });

    const wrapper = createWrapper(queryClient);

    const { result } = renderHook(
      () => ({
        watchlist: useWatchlist(),
        favorites: useFavorites(),
        watchlistMut: useWatchlistMutations(),
        favoriteMut: useFavoriteMutations(),
        statusMovie: useMediaVaultStatus(693134, 'movie'),
      }),
      { wrapper }
    );

    await waitFor(() => {
      expect(result.current.watchlist.isLoading).toBe(false);
    });
    expect(result.current.statusMovie.isInWatchlist).toBe(false);
    expect(result.current.statusMovie.isFavorite).toBe(false);

    // Add via toggleWatchlist -> synchronizes across useWatchlist & useMediaVaultStatus + invalidates query
    await act(async () => {
      await result.current.statusMovie.toggleWatchlist();
    });

    expect(addWatchlistSpy).toHaveBeenCalledTimes(1);
    await waitFor(() => {
      expect(result.current.statusMovie.isInWatchlist).toBe(true);
      expect(result.current.watchlist.items).toHaveLength(1);
    });
    expect(invalidateSpy).toHaveBeenCalledWith({
      queryKey: ['supabase', 'vault', 'watchlist', 'user-vault-001'],
    });

    // Adding same item via addItem avoids duplicate backend insert
    await act(async () => {
      await result.current.watchlistMut.addItem({ tmdbId: 693134, mediaType: 'movie' });
    });
    expect(addWatchlistSpy).toHaveBeenCalledTimes(1);

    // Toggle favorite on -> reflects in useFavorites & useMediaVaultStatus
    await act(async () => {
      await result.current.statusMovie.toggleFavorite();
    });
    await waitFor(() => {
      expect(result.current.statusMovie.isFavorite).toBe(true);
      expect(result.current.favorites.items).toHaveLength(1);
    });
    expect(invalidateSpy).toHaveBeenCalledWith({
      queryKey: ['supabase', 'vault', 'favorites', 'user-vault-001'],
    });

    // Toggle watchlist off -> removes cleanly
    await act(async () => {
      await result.current.statusMovie.toggleWatchlist();
    });
    await waitFor(() => {
      expect(result.current.statusMovie.isInWatchlist).toBe(false);
      expect(result.current.watchlist.items).toHaveLength(0);
    });
  });

  it('hydrates saved TMDB IDs using shared React Query detail cache without redundant fetches', async () => {
    vi.stubEnv('VITE_TMDB_API_KEY', 'test-tmdb-key');
    const queryClient = createTestQueryClient();

    const getMovieSpy = vi.spyOn(tmdbApi, 'getMovieDetails').mockResolvedValue({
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

    const wrapper = createWrapper(queryClient);
    const { result } = renderHook(
      () => useSavedMediaDetails([sampleMovieWatchlist]),
      { wrapper }
    );

    await waitFor(() => {
      expect(result.current[0]?.details?.title).toBe('Dune: Part Two');
    });
    expect(getMovieSpy).toHaveBeenCalledTimes(1);
    expect(result.current[0]?.details?.year).toBe('2024');
    expect(result.current[0]?.details?.tmdbRating).toBe(8.5);
  });
});
