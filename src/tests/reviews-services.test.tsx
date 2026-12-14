import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { User } from '@supabase/supabase-js';
import * as supabaseClientModule from '@/services/supabase/client';
import * as reviewsService from '@/services/supabase/reviews';
import { useReviewMutations, useTitleReviews } from '@/hooks/useReviews';
import { useAuthStore } from '@/stores/auth-store';
import { MediaReview, RawReviewRow } from '@/types/review';

const mockUser = {
  id: 'user-rev-001',
  email: 'reviewer@cinevault.dev',
  user_metadata: { display_name: 'Devansh Reviewer' },
  app_metadata: {},
  aud: 'authenticated',
  created_at: '2026-12-01T00:00:00.000Z',
} as unknown as User;

const rawRowOne: RawReviewRow = {
  id: 'rev-uuid-1',
  user_id: 'user-rev-001',
  tmdb_id: 693134,
  media_type: 'movie',
  rating: 9,
  title: 'Monolithic Sci-Fi Craft',
  body: 'Denis Villeneuve turns sound design and desert scale into pure cinema.',
  contains_spoilers: false,
  created_at: '2026-12-14T10:00:00.000Z',
  updated_at: '2026-12-14T10:00:00.000Z',
};

const rawRowTwo: RawReviewRow = {
  id: 'rev-uuid-2',
  user_id: 'user-rev-002',
  tmdb_id: 693134,
  media_type: 'movie',
  rating: 5,
  title: null,
  body: 'Impressive craft though the pacing stretches in the middle act.',
  contains_spoilers: true,
  created_at: '2026-12-14T08:00:00.000Z',
  updated_at: '2026-12-14T08:00:00.000Z',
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

function createWrapper(client: QueryClient) {
  return function QueryWrapper({ children }: { children: React.ReactNode }) {
    return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
  };
}

describe('Milestone 7 — Community Reviews Services & React Query Hooks', () => {
  beforeEach(() => {
    vi.stubEnv('VITE_SUPABASE_URL', 'https://cinevault-m7-test.supabase.co');
    vi.stubEnv('VITE_SUPABASE_ANON_KEY', 'sb_publishable_m7_test_key');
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

  it('validates review inputs, aggregates distributions, and sorts/filters cleanly', () => {
    expect(
      reviewsService.validateReviewInput({
        rating: 0,
        title: 'Bad score',
        body: 'Valid review text with enough chars.',
      })
    ).toEqual({
      valid: false,
      errors: { rating: 'Select a rating between 1 and 10.' },
    });

    expect(
      reviewsService.validateReviewInput({
        rating: 8,
        title: 'Too short body',
        body: 'Short',
      }).errors.body
    ).toMatch(/at least 10 characters/i);

    const sample: MediaReview[] = [
      {
        id: '1',
        userId: 'u1',
        tmdbId: 693134,
        mediaType: 'movie',
        rating: 9,
        title: 'Great',
        body: 'Loved every frame of this feature film.',
        containsSpoilers: false,
        createdAt: '2026-12-14T10:00:00Z',
        updatedAt: '2026-12-14T10:00:00Z',
        authorName: 'One',
        authorAvatarUrl: null,
      },
      {
        id: '2',
        userId: 'u2',
        tmdbId: 693134,
        mediaType: 'movie',
        rating: 5,
        title: 'Mixed',
        body: 'Pacing dips in act two despite strong visuals.',
        containsSpoilers: false,
        createdAt: '2026-12-14T11:00:00Z',
        updatedAt: '2026-12-14T11:00:00Z',
        authorName: 'Two',
        authorAvatarUrl: null,
      },
      {
        id: '3',
        userId: 'u3',
        tmdbId: 693134,
        mediaType: 'movie',
        rating: 2,
        title: 'Weak',
        body: 'Script leaves core character motivations flat.',
        containsSpoilers: true,
        createdAt: '2026-12-14T09:00:00Z',
        updatedAt: '2026-12-14T09:00:00Z',
        authorName: 'Three',
        authorAvatarUrl: null,
      },
    ];

    const stats = reviewsService.computeReviewAggregate(sample);
    expect(stats.totalCount).toBe(3);
    expect(stats.averageRating).toBe(5.3);
    expect(stats.positiveCount).toBe(1);
    expect(stats.mixedCount).toBe(1);
    expect(stats.criticalCount).toBe(1);
    expect(stats.distribution.find((b) => b.score === 9)?.count).toBe(1);

    expect(
      reviewsService.sortAndFilterReviews(sample, 'highest', 'all').map((r) => r.id)
    ).toEqual(['1', '2', '3']);
    expect(
      reviewsService.sortAndFilterReviews(sample, 'lowest', 'all').map((r) => r.id)
    ).toEqual(['3', '2', '1']);
    expect(
      reviewsService.sortAndFilterReviews(sample, 'newest', 'all').map((r) => r.id)
    ).toEqual(['2', '1', '3']);
    expect(
      reviewsService.sortAndFilterReviews(sample, 'newest', 'critical').map((r) => r.id)
    ).toEqual(['3']);
  });

  it('fetches reviews with safe reviewer profile RPC enrichment, creates, updates, deletes, and handles 23505 duplicates', async () => {
    const orderMock = vi.fn().mockResolvedValue({
      data: [rawRowOne, rawRowTwo],
      error: null,
    });
    const eqMediaSelect = vi.fn().mockReturnValue({ order: orderMock });
    const eqTmdbSelect = vi.fn().mockReturnValue({ eq: eqMediaSelect });
    const selectMock = vi.fn().mockReturnValue({ eq: eqTmdbSelect });

    const insertSingleMock = vi.fn().mockResolvedValue({
      data: rawRowOne,
      error: null,
    });
    const insertSelectMock = vi.fn().mockReturnValue({ single: insertSingleMock });
    const insertMock = vi.fn().mockReturnValue({ select: insertSelectMock });

    const updateSingleMock = vi.fn().mockResolvedValue({
      data: { ...rawRowOne, rating: 10, contains_spoilers: true },
      error: null,
    });
    const updateSelectMock = vi.fn().mockReturnValue({ single: updateSingleMock });
    const eqUpdateUserMock = vi.fn().mockReturnValue({ select: updateSelectMock });
    const eqUpdateIdMock = vi.fn().mockReturnValue({ eq: eqUpdateUserMock });
    const updateMock = vi.fn().mockReturnValue({ eq: eqUpdateIdMock });

    const eqDeleteUserMock = vi.fn().mockResolvedValue({ error: null });
    const eqDeleteIdMock = vi.fn().mockReturnValue({ eq: eqDeleteUserMock });
    const deleteMock = vi.fn().mockReturnValue({ eq: eqDeleteIdMock });

    const rpcMock = vi.fn().mockResolvedValue({
      data: [
        {
          id: 'user-rev-001',
          display_name: 'Devansh Reviewer',
          avatar_url: 'https://example.com/devansh.jpg',
        },
      ],
      error: null,
    });

    vi.spyOn(supabaseClientModule, 'getSupabaseClient').mockReturnValue({
      from: vi.fn().mockReturnValue({
        select: selectMock,
        insert: insertMock,
        update: updateMock,
        delete: deleteMock,
      }),
      rpc: rpcMock,
    } as unknown as ReturnType<typeof supabaseClientModule.getSupabaseClient>);

    const loaded = await reviewsService.fetchTitleReviews(693134, 'movie');
    expect(loaded).toHaveLength(2);
    expect(loaded[0].authorName).toBe('Devansh Reviewer');
    expect(loaded[1].authorName).toBe('CineVault Member'); // graceful fallback when profile row absent
    expect(rpcMock).toHaveBeenCalledWith('get_reviewer_profiles', {
      p_user_ids: ['user-rev-001', 'user-rev-002'],
    });

    const created = await reviewsService.createReview('user-rev-001', {
      tmdbId: 693134,
      mediaType: 'movie',
      rating: 9,
      title: 'Monolithic Sci-Fi Craft',
      body: 'Denis Villeneuve turns sound design and desert scale into pure cinema.',
      containsSpoilers: false,
    });
    expect(created.rating).toBe(9);

    const updated = await reviewsService.updateReview('user-rev-001', 'rev-uuid-1', {
      rating: 10,
      title: 'Monolithic Sci-Fi Craft',
      body: 'Updated reflection after IMAX rewatch.',
      containsSpoilers: true,
    });
    expect(eqUpdateIdMock).toHaveBeenCalledWith('id', 'rev-uuid-1');
    expect(eqUpdateUserMock).toHaveBeenCalledWith('user_id', 'user-rev-001');
    expect(updated.rating).toBe(10);
    expect(updated.containsSpoilers).toBe(true);

    await reviewsService.deleteReview('user-rev-001', 'rev-uuid-1');
    expect(eqDeleteIdMock).toHaveBeenCalledWith('id', 'rev-uuid-1');
    expect(eqDeleteUserMock).toHaveBeenCalledWith('user_id', 'user-rev-001');

    // Simulate Postgres 23505 duplicate violation
    insertSingleMock.mockResolvedValueOnce({
      data: null,
      error: { code: '23505', message: 'duplicate key value violates unique constraint' },
    });
    await expect(
      reviewsService.createReview('user-rev-001', {
        tmdbId: 693134,
        mediaType: 'movie',
        rating: 8,
        body: 'Attempting duplicate review on the same title.',
        containsSpoilers: false,
      })
    ).rejects.toThrow(/already published a review/i);
  });

  it('synchronizes useTitleReviews and useReviewMutations cleanly via React Query invalidation', async () => {
    const queryClient = createTestQueryClient();
    const invalidateSpy = vi.spyOn(queryClient, 'invalidateQueries');
    const reviewStore: MediaReview[] = [];

    vi.spyOn(reviewsService, 'fetchTitleReviews').mockImplementation(async () => [
      ...reviewStore,
    ]);
    vi.spyOn(reviewsService, 'createReview').mockImplementation(async (uid, input) => {
      const created: MediaReview = {
        id: 'rev-hook-1',
        userId: uid,
        tmdbId: input.tmdbId,
        mediaType: input.mediaType,
        rating: input.rating,
        title: input.title?.trim() || null,
        body: input.body.trim(),
        containsSpoilers: input.containsSpoilers,
        createdAt: '2026-12-14T15:00:00.000Z',
        updatedAt: '2026-12-14T15:00:00.000Z',
        authorName: 'Devansh Reviewer',
        authorAvatarUrl: null,
      };
      reviewStore.unshift(created);
      return created;
    });
    vi.spyOn(reviewsService, 'updateReview').mockImplementation(async (_, reviewId, input) => {
      const idx = reviewStore.findIndex((r) => r.id === reviewId);
      const next: MediaReview = {
        ...reviewStore[idx],
        rating: input.rating,
        title: input.title?.trim() || null,
        body: input.body.trim(),
        containsSpoilers: input.containsSpoilers,
        updatedAt: '2026-12-14T15:05:00.000Z',
      };
      reviewStore[idx] = next;
      return next;
    });
    vi.spyOn(reviewsService, 'deleteReview').mockImplementation(async (_, reviewId) => {
      const idx = reviewStore.findIndex((r) => r.id === reviewId);
      if (idx >= 0) reviewStore.splice(idx, 1);
    });

    const { result } = renderHook(
      () => ({
        query: useTitleReviews(693134, 'movie'),
        mut: useReviewMutations(693134, 'movie'),
      }),
      { wrapper: createWrapper(queryClient) }
    );

    await waitFor(() => expect(result.current.query.isLoading).toBe(false));
    expect(result.current.query.reviews).toHaveLength(0);

    // Publish
    await act(async () => {
      await result.current.mut.publishReview({
        rating: 8,
        title: 'Crisp Vision',
        body: 'Sound mix and production design stand out immediately.',
        containsSpoilers: false,
      });
    });

    await waitFor(() => {
      expect(result.current.query.reviews).toHaveLength(1);
      expect(result.current.query.userReview?.rating).toBe(8);
    });
    expect(invalidateSpy).toHaveBeenCalledWith({
      queryKey: ['supabase', 'reviews', 'movie', 693134],
    });

    // Duplicate prevention inside mutation layer
    await act(async () => {
      await expect(
        result.current.mut.publishReview({
          rating: 9,
          body: 'Should reject duplicate local attempt.',
          containsSpoilers: false,
        })
      ).rejects.toThrow(/already published a review/i);
    });

    // Edit
    await act(async () => {
      await result.current.mut.editReview('rev-hook-1', {
        rating: 10,
        title: 'Masterwork',
        body: 'Elevated to a 10 after second screening.',
        containsSpoilers: true,
      });
    });

    await waitFor(() => {
      expect(result.current.query.userReview?.rating).toBe(10);
      expect(result.current.query.aggregate.averageRating).toBe(10);
    });

    // Delete
    await act(async () => {
      await result.current.mut.removeReview('rev-hook-1');
    });

    await waitFor(() => {
      expect(result.current.query.reviews).toHaveLength(0);
      expect(result.current.query.userReview).toBeNull();
    });
  });
});
