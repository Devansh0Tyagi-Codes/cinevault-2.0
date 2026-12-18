import { useMemo } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { useSafeQueryClient } from '@/hooks/useVault';
import { hasSupabaseConfig } from '@/services/supabase/client';
import {
  computeReviewAggregate,
  createReview,
  deleteReview,
  fetchRecentCommunityReviews,
  fetchTitleReviews,
  updateReview,
} from '@/services/supabase/reviews';
import { useAuthStore } from '@/stores/auth-store';
import { MediaType } from '@/types/media';
import {
  CreateReviewInput,
  MediaReview,
  UpdateReviewInput,
} from '@/types/review';

const EMPTY_REVIEWS: MediaReview[] = [];

export const reviewQueryKeys = {
  all: ['supabase', 'reviews'] as const,
  recent: (limit: number) => ['supabase', 'reviews', 'recent', limit] as const,
  title: (mediaType: MediaType, tmdbId: number) =>
    ['supabase', 'reviews', mediaType, tmdbId] as const,
};

/**
 * Reads recent public M7 community reviews across titles for the homepage showcase.
 */
export function useRecentCommunityReviews(limit = 4) {
  const queryClient = useSafeQueryClient();
  const isConfigured = hasSupabaseConfig();
  const queryKey = reviewQueryKeys.recent(limit);

  const query = useQuery<MediaReview[], Error>(
    {
      queryKey,
      queryFn: () => fetchRecentCommunityReviews(limit),
      enabled: isConfigured,
      staleTime: 1000 * 60 * 2,
      gcTime: 1000 * 60 * 30,
      retry: 1,
    },
    queryClient
  );

  return {
    reviews: isConfigured ? query.data ?? EMPTY_REVIEWS : EMPTY_REVIEWS,
    isSupabaseConfigured: isConfigured,
    isLoading: isConfigured && query.isLoading,
    isError: isConfigured && query.isError,
    error: isConfigured ? query.error : null,
    refetch: () => query.refetch(),
  };
}

/**
 * Reads community reviews and computed aggregate stats for a TMDB movie or TV series.
 */
export function useTitleReviews(tmdbId: number, mediaType: MediaType) {
  const queryClient = useSafeQueryClient();
  const user = useAuthStore((state) => state.user);
  const isConfigured = hasSupabaseConfig();
  const isEnabled = Number.isInteger(tmdbId) && tmdbId > 0 && isConfigured;
  const queryKey = reviewQueryKeys.title(mediaType, tmdbId);

  const query = useQuery<MediaReview[], Error>(
    {
      queryKey,
      queryFn: () => fetchTitleReviews(tmdbId, mediaType),
      enabled: isEnabled,
      staleTime: 1000 * 60 * 2,
      gcTime: 1000 * 60 * 30,
      retry: 1,
    },
    queryClient
  );

  const reviews = isEnabled ? query.data ?? EMPTY_REVIEWS : EMPTY_REVIEWS;

  const aggregate = useMemo(() => computeReviewAggregate(reviews), [reviews]);

  const userReview = useMemo(() => {
    if (!user) return null;
    return reviews.find((review) => review.userId === user.id) ?? null;
  }, [reviews, user]);

  return {
    reviews,
    aggregate,
    userReview,
    isSupabaseConfigured: isConfigured,
    isLoading: isEnabled && query.isLoading,
    isFetching: isEnabled && query.isFetching,
    isError: isEnabled && query.isError,
    error: isEnabled ? query.error : null,
    refetch: () => query.refetch(),
  };
}

export interface UpdateReviewMutationArgs {
  reviewId: string;
  input: UpdateReviewInput;
}

/**
 * Provides create/update/delete mutations synchronized cleanly with the title review cache.
 */
export function useReviewMutations(tmdbId: number, mediaType: MediaType) {
  const queryClient = useSafeQueryClient();
  const user = useAuthStore((state) => state.user);
  const userId = user?.id;
  const queryKey = reviewQueryKeys.title(mediaType, tmdbId);

  const createMutation = useMutation<MediaReview, Error, Omit<CreateReviewInput, 'tmdbId' | 'mediaType'>>(
    {
      mutationFn: async (input) => {
        if (!userId) {
          throw new Error('Please sign in to publish a review.');
        }

        const cachedExisting = queryClient
          .getQueryData<MediaReview[]>(queryKey)
          ?.find((entry) => entry.userId === userId);
        if (cachedExisting) {
          throw new Error(
            'You have already published a review for this title. Edit or delete your existing review instead.'
          );
        }

        return createReview(userId, {
          ...input,
          tmdbId,
          mediaType,
        });
      },
      onSuccess: async (created) => {
        queryClient.setQueryData<MediaReview[]>(queryKey, (prev = []) => [
          created,
          ...prev.filter((entry) => entry.id !== created.id),
        ]);
        await queryClient.invalidateQueries({ queryKey });
      },
    },
    queryClient
  );

  const updateMutation = useMutation<MediaReview, Error, UpdateReviewMutationArgs>(
    {
      mutationFn: async ({ reviewId, input }) => {
        if (!userId) {
          throw new Error('Please sign in to edit your review.');
        }
        return updateReview(userId, reviewId, input);
      },
      onSuccess: async (updated) => {
        queryClient.setQueryData<MediaReview[]>(queryKey, (prev = []) =>
          prev.map((entry) => (entry.id === updated.id ? updated : entry))
        );
        await queryClient.invalidateQueries({ queryKey });
      },
    },
    queryClient
  );

  const deleteMutation = useMutation<void, Error, string>(
    {
      mutationFn: async (reviewId) => {
        if (!userId) {
          throw new Error('Please sign in to delete your review.');
        }
        return deleteReview(userId, reviewId);
      },
      onSuccess: async (_, reviewId) => {
        queryClient.setQueryData<MediaReview[]>(queryKey, (prev = []) =>
          prev.filter((entry) => entry.id !== reviewId)
        );
        await queryClient.invalidateQueries({ queryKey });
      },
    },
    queryClient
  );

  return {
    publishReview: (input: Omit<CreateReviewInput, 'tmdbId' | 'mediaType'>) =>
      createMutation.mutateAsync(input),
    editReview: (reviewId: string, input: UpdateReviewInput) =>
      updateMutation.mutateAsync({ reviewId, input }),
    removeReview: (reviewId: string) => deleteMutation.mutateAsync(reviewId),
    isPublishing: createMutation.isPending,
    isEditing: updateMutation.isPending,
    isDeleting: deleteMutation.isPending,
  };
}
